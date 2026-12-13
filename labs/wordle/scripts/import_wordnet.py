"""
Import candidate answer words from Open English WordNet into
scripts/wordnet_candidates.json, for review before any reach the game.

WordNet doesn't order a word's meanings by everyday use, so roughly 4 in 10
automatic picks land on the wrong meaning, an obscure word or an unsuitable
one (a sample of 60 from the 2025 edition: 35 fair answers). The candidates
are therefore raw material: each is reviewed (right meaning, a hint in the
game's style, or rejected) and the keepers are added to wordbank_extra.py.
The game build never reads this file.

Re-run this script to refresh the candidates, for example when a new WordNet
edition comes out:

    python3 -m venv .venv && .venv/bin/pip install wn wordfreq
    .venv/bin/python scripts/import_wordnet.py            # oewn:2025 by default
    .venv/bin/python scripts/import_wordnet.py --edition oewn:2026

Sources and licences
  - Open English WordNet (https://en-word.net), CC BY 4.0. Definitions are
    used as hints, lexicographer files and hypernyms as categories.
  - wordfreq (https://github.com/rspeer/wordfreq), data CC BY-SA 4.0. Used
    only to keep everyday words; no wordfreq data is stored in the snapshot.

What gets in
  - Lowercase single words of 4 to 8 letters (no proper nouns, no phrases).
  - Common words only (wordfreq Zipf frequency at or above --min-zipf).
  - The word's most common sense; nouns, verbs and adjectives.
  - A clean one-line hint that doesn't contain the word or its stem.
  - Nothing offensive, vulgar, slang or archaic, judged across every sense.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

import wn
from wordfreq import zipf_frequency

HERE = Path(__file__).resolve().parent
OUT = HERE / "wordnet_candidates.json"
LENGTHS = range(4, 9)

POS_NAMES = {"n": "Noun", "v": "Verb", "a": "Adjective", "s": "Adjective"}

# Lexicographer file → category, before the hypernym refinements below.
LEXFILE_CATEGORY = {
    "noun.food": "Food",
    "noun.animal": "Animals",
    "noun.plant": "Nature",
    "noun.object": "Nature",
    "noun.location": "Places",
    "noun.body": "Body",
    "noun.feeling": "Emotion",
    "noun.time": "Time",
    "noun.person": "People",
    "noun.substance": "Material",
    "noun.shape": "Shapes",
    "noun.communication": "Words",
    "noun.cognition": "Mind",
    "noun.phenomenon": "Science",
    "noun.process": "Science",
    "noun.quantity": "Numbers",
    "noun.group": "Social",
    "noun.artifact": "Everyday",
    "noun.possession": "Everyday",
    "noun.act": "Everyday",
    "noun.event": "Everyday",
    "noun.state": "Abstract",
    "noun.attribute": "Abstract",
    "noun.relation": "Abstract",
    "noun.motive": "Abstract",
}

# These lexicographer files are specific enough to keep as they are.
TRUSTED_LEXFILES = {
    "noun.food", "noun.animal", "noun.plant", "noun.body", "noun.person",
    "noun.feeling", "noun.time", "noun.shape", "noun.quantity",
}

# Hypernym lemmas that pin a noun to a more specific (Thread) theme. Checked in
# order; the first match wins.
HYPERNYM_THEMES = [
    ("Weather", {"weather", "atmospheric phenomenon", "precipitation", "wind", "storm", "cloud"}),
    ("Clothing", {"garment", "clothing", "footwear", "headdress", "apparel", "accessory", "jewelry"}),
    ("Music", {"musical instrument", "music", "musical composition", "song", "dance music"}),
    ("Travel", {"vehicle", "conveyance", "craft", "aircraft", "vessel", "boat", "road", "journey", "travel"}),
    ("Games", {"game equipment", "game", "sport", "athletic game", "toy", "plaything"}),
    ("Tech", {"electronic device", "electronic equipment", "computer", "machine", "electrical device", "software", "network"}),
    ("Arts", {"work of art", "art", "painting", "sculpture", "graphic art", "drama", "dramatic composition", "literary composition", "craft"}),
    ("Home", {"furniture", "furnishing", "kitchen utensil", "cooking utensil", "tableware", "housing", "room", "bedclothes", "home appliance", "dwelling"}),
    ("Food", {"food", "foodstuff", "dish", "beverage", "drink", "fruit", "vegetable", "edible fruit"}),
    ("Science", {"chemical element", "scientific discipline", "natural science", "celestial body", "physical phenomenon"}),
    ("Places", {"building", "structure", "geographical area", "region", "facility"}),
]

# A word is skipped if ANY of its senses is described this way.
FLAG_RE = re.compile(
    r"\b(offensive|vulgar|obscene|derogatory|disparaging|slur|"
    r"pejorative|insult|contemptuous|ethnic|racial|"
    r"sexual|genitals?|penis|vagina|testicle|copulat|intercourse|prostitut|"
    r"excrement|feces|faeces|urinat|narcotic|heroin|cocaine)",
    re.I,
)

# The chosen sense is skipped if it is described this way: fine words in
# general, but not a fair or pleasant game answer in this meaning.
SENSE_FLAG_RE = re.compile(
    r"\b(slang|archaic|obsolete|dialect|religio|jewish|christian|muslim|islam|"
    r"hindu|buddhis|church|bible|biblical|god|deity|"
    r"disease|infection|illness|syndrome|pus|bacteria|toxin|tumou?r|"
    r"pubis|pubic|anus|rectum|menstrua|pregnan|"
    r"suicide|corpse|execution|torture|drugs?|alcoholic|weaponry|military)",
    re.I,
)

# Common words that are fine in a dictionary but not as a game answer.
BLOCKLIST = {
    "nazi", "rape", "raped", "rapist", "porn", "suicide", "kill", "murder",
    "corpse", "torture", "slave", "slavery", "abuse", "bomb", "terror",
    "drugs", "booze", "drunk", "whore", "bitch", "bastard", "damn", "hell",
    "crap", "piss", "shit", "fuck", "cunt", "dick", "cock", "pussy", "tits",
    "boob", "boobs", "nude", "naked", "sexy", "horny", "orgasm", "erotic",
    "bloody", "gore", "dead", "death", "dying", "cancer", "tumor", "tumour",
    "abort", "fetus", "foetus", "virgin", "nipple", "breast", "condom",
}

# Weak definition openings that rarely make a fair hint.
WEAK_OPENINGS = re.compile(
    r"^(of or relating to|relating to|of or pertaining to|pertaining to|"
    r"the act of|an act of|the quality of|the state of|the property of|"
    r"a variant of|any of|one of|in a .* manner|someone who is|"
    r"a person who is|having the quality|characterized by|resembling|"
    r"used of|(an? )?(abbreviation|acronym)\b|the (first|second|third) letter|"
    r"relating|of |in a |to |affected by|being |an? (indefinite|unspecified))",
    re.I,
)


def ancestor_lemmas(synset, limit=12):
    """Lemma names of a synset's hypernyms, nearest first."""
    seen, out, frontier = set(), [], [synset]
    while frontier and len(out) < 200:
        nxt = []
        for s in frontier:
            for h in s.hypernyms() + s.get_related("instance_hypernym"):
                if h.id in seen:
                    continue
                seen.add(h.id)
                out.extend(l.lower() for l in h.lemmas())
                nxt.append(h)
        frontier = nxt
        limit -= 1
        if limit <= 0:
            break
    return out


def category_for(synset, pos):
    if pos == "v":
        return "Action"
    if pos in ("a", "s"):
        return "Adjective"
    lexfile = synset.lexfile()
    if lexfile in TRUSTED_LEXFILES:
        return LEXFILE_CATEGORY[lexfile]
    ancestors = set(ancestor_lemmas(synset))
    for theme, keys in HYPERNYM_THEMES:
        if ancestors & keys:
            return theme
    return LEXFILE_CATEGORY.get(synset.lexfile(), "Everyday")


def stems(word):
    """Forms whose presence in a hint would give the word away."""
    w = word.lower()
    forms = {w}
    for suffix in ("ing", "ed", "es", "er", "s", "e", "y", "ly", "ness", "ion"):
        if w.endswith(suffix) and len(w) - len(suffix) >= 4:
            forms.add(w[: -len(suffix)])
    if len(w) >= 6:
        forms.add(w[: len(w) - 2])
    return {f for f in forms if len(f) >= 4} or {w}


def clean_hint(definition, word):
    text = definition.strip()
    text = re.sub(r"\([^)]*\)", "", text)       # drop parentheticals
    text = text.split(";")[0]                    # first clause only
    text = re.sub(r"\s+", " ", text).strip(" ,.:-")
    if not text or WEAK_OPENINGS.search(text):
        return None
    if len(text) > 90:
        cut = max(text.rfind(m, 0, 88) for m in (",", " and ", " or ", " that ", " with ", " which "))
        if cut < 30:
            return None
        text = text[:cut].rstrip(" ,")
    words = text.split()
    if len(words) < 2 or len(text) < 10:
        return None
    lowered = text.lower()
    for form in stems(word):
        if re.search(rf"\b{re.escape(form)}", lowered):
            return None
    if '"' in text or "`" in text:
        return None
    return text[0].upper() + text[1:]


def looks_inflected(lemma, lemmas):
    """CLOSED, CHARGED, TEMPTING, LOGGING: forms of a shorter base word."""
    w = lemma
    bases = []
    if w.endswith("ed"):
        bases += [w[:-2], w[:-1], w[:-3]]
    if w.endswith("ing"):
        bases += [w[:-3], w[:-3] + "e", w[:-4]]
    return any(len(b) >= 3 and b in lemmas for b in bases)


# Concrete kinds of noun, most game-friendly first. A word's answer sense is
# its best-ranked noun sense here; abstract nouns (states, acts, groups,
# people) are left out because their first-listed sense is often not the
# everyday one.
CONCRETE_LEXFILES = [
    "noun.animal", "noun.plant", "noun.artifact", "noun.food", "noun.object",
    "noun.body", "noun.phenomenon", "noun.substance", "noun.location",
    "noun.shape", "noun.time", "noun.quantity",
]


def primary_sense(senses):
    """Pick the sense a player would think of first.

    WordNet lists senses in an order that is not everyday usage (TIGER's first
    sense is "a fierce person", TABLE's is "a set of data"), so: the most
    concrete noun sense wins (TIGER the cat, TABLE the furniture, TUNA the
    fish). Words with no concrete noun sense are used as adjectives when that
    is their main part of speech. Verbs are left out: their first-listed
    sense is often figurative (LEND: "bestow a quality on").
    """
    nouns = [s for s in senses if s.word().pos == "n" and s.synset().lexfile() in CONCRETE_LEXFILES]
    if nouns:
        return min(enumerate(nouns), key=lambda t: (CONCRETE_LEXFILES.index(t[1].synset().lexfile()), t[0]))[1]
    adjs = [s for s in senses if s.word().pos in ("a", "s")]
    if adjs and len(adjs) * 2 >= len(senses):
        return adjs[0]
    return None


def build(edition, min_zipf, min_zipf_adj):
    wordnet = wn.Wordnet(edition)
    picked = {L: {} for L in LENGTHS}
    skipped = {"rare": 0, "flagged": 0, "hint": 0, "pos": 0, "inflected": 0}
    lemmas = {w.lemma() for w in wordnet.words()}

    for entry in wordnet.words():
        lemma = entry.lemma()
        if not lemma.isascii() or not lemma.isalpha() or not lemma.islower():
            continue
        L = len(lemma)
        if L not in picked or lemma.upper() in picked[L]:
            continue
        if lemma in BLOCKLIST:
            skipped["flagged"] += 1
            continue
        zipf = zipf_frequency(lemma, "en")
        if zipf < min_zipf:
            skipped["rare"] += 1
            continue
        if looks_inflected(lemma, lemmas):
            skipped["inflected"] += 1
            continue

        # Every sense of this spelling, across parts of speech.
        all_senses = wordnet.senses(lemma)
        if any(FLAG_RE.search(s.synset().definition() or "") for s in all_senses):
            skipped["flagged"] += 1
            continue

        sense = primary_sense(all_senses)
        if sense is None:
            skipped["pos"] += 1
            continue
        synset = sense.synset()
        pos = sense.word().pos
        if pos in ("a", "s") and zipf < min_zipf_adj:
            skipped["rare"] += 1
            continue
        if SENSE_FLAG_RE.search(synset.definition() or ""):
            skipped["flagged"] += 1
            continue
        hint = clean_hint(synset.definition() or "", lemma)
        if not hint:
            skipped["hint"] += 1
            continue
        picked[L][lemma.upper()] = [
            lemma.upper(), category_for(synset, pos), POS_NAMES[pos], hint,
        ]

    return {str(L): sorted(picked[L].values()) for L in LENGTHS}, skipped


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--edition", default="oewn:2025")
    parser.add_argument("--min-zipf", type=float, default=3.0)
    parser.add_argument("--min-zipf-adj", type=float, default=3.6,
                        help="Adjectives need to be more common to make fair answers")
    args = parser.parse_args()

    words, skipped = build(args.edition, args.min_zipf, args.min_zipf_adj)
    lexicon = wn.Wordnet(args.edition).lexicons()[0]
    snapshot = {
        "source": f"{lexicon.label} {lexicon.version}",
        "license": lexicon.license,
        "min_zipf": args.min_zipf,
        "min_zipf_adj": args.min_zipf_adj,
        "words": words,
    }
    OUT.write_text(json.dumps(snapshot, indent=1, ensure_ascii=True) + "\n", encoding="utf-8")
    total = sum(len(v) for v in words.values())
    print(f"Wrote {OUT.name}: {total} words", {k: len(v) for k, v in words.items()})
    print("Skipped:", skipped)


if __name__ == "__main__":
    main()
