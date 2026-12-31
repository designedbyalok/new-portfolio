# Prints a unit for reading: python3 read.py 4
import json,sys,os
u=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),f'unit{sys.argv[1]}.json')))
print(u['title'],'|',u['promise'])
for s in u['steps']:
    print(f"\n## {s['id']} {s['title']} | IDEA {s['idea']}\nSCENE {s['scene']}\nTRICK[{s['trick']['kind']}] {s['trick']['setup']} >> {s['trick']['reveal']}\nEXPLAIN {s['explain']['text']}\nSTUDY {s['study']['text']}\nTRY {s['try']}")
    for q in s['play']+s['reserve']:
        a=' / '.join(q['options']) if 'options' in q else str(q.get('items') or q['answer'])
        print(f"{q['id'].split('.')[-1]} {q['kind'][:6]} {q['level'][0]} {q['prompt']}\n    {a}\n    why: {q['why']}"+(f"\n    pic: {q['picture']}" if 'picture' in q else ''))
