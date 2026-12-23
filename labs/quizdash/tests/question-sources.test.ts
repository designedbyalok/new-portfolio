import {test,expect} from 'bun:test'
import {candidate,parseDB,parseQA,Seen,type Raw} from '../scripts/question-sources'
import {editPrompt,omit} from '../scripts/question-edits'
import {build} from '../scripts/import-questions'

const row:Raw={source:1,line:1,group:'geography',prompt:'What is the capital of Denmark?',
  right:'Copenhagen',choices:['Stockholm','Copenhagen','Oslo','Bern']}

test('OpenTriviaQA validates option order, preserves lines and puts the keyed answer first',()=>{
  const qa=['','#Q What is the capital of Denmark?','^ Copenhagen','A Stockholm','B Copenhagen','C Oslo','D Bern']
  const rows=parseQA(qa.join('\r\n'),5)
  expect(rows[0]).toEqual({...row,line:2,source:5})
  expect(candidate(rows[0])?.entry).toEqual([row.prompt,row.right,'Stockholm','Oslo','Bern'])
  expect(parseQA(qa.join('\n').replace('B Copenhagen','D Copenhagen'),5)).toHaveLength(0)
})

test('Open Trivia DB decodes entities and maps both boolean values without exposing option order',()=>{
  const raw=['False','True'].map((correct_answer,i)=>({
    category:'Science &amp; Nature',question:'The term &quot;sun&quot; refers to a planet.',
    correct_answer,incorrect_answers:[i?'False':'True']
  }))
  const rows=parseDB(JSON.stringify(raw,null,2))
  expect(rows.map(r=>r.line)).toEqual([4,12])
  expect(rows[0].group).toBe('Science & Nature')
  for(const [i,r] of rows.entries())expect(candidate(r)?.entry).toEqual({
    kind:'truefalse',prompt:'The term "sun" refers to a planet.',answer:!!i
  })
})

test('incomplete, unsafe or unshufflable entries are dropped',()=>{
  for(const changes of [
    {right:'Missing'}, {choices:row.choices.slice(0,3)}, {choices:[...row.choices.slice(0,3),'oslo!']},
    {choices:[...row.choices.slice(0,3),'All of the above']}, {prompt:'Which city is pictured here?'},
    {prompt:'Who is the current president?'},{prompt:'Who wrote this song?'},{prompt:'&lt;script&gt; Which capital is it?'}
  ])expect(candidate({...row,...changes})).toBeUndefined()
})

test('catch repeats across different wordings and inverse capital questions',()=>{
  const seen=new Seen()
  const c=candidate(row)!
  expect(seen.has(c)).toBe(false)
  seen.add('Which country has Copenhagen as its capital?','Denmark')
  expect(seen.has(c)).toBe(true)
  const other=new Seen()
  other.add('Which city is the capital of Denmark?',row.right)
  expect(other.has(c)).toBe(true)
})

test('known stale keys and edits are pinned to the source line',()=>{
  expect(omit.has('8-30317')).toBe(true)
  expect(editPrompt('0-24998','original')).toContain('volume')
  expect(editPrompt('1-24998','original')).toBe('original')
})

test('draft import requires a calendar date and a bounded pack size',async()=>{
  await expect(build('../live',32)).rejects.toThrow()
  await expect(build('2026-02-30',32)).rejects.toThrow()
  await expect(build('2026-12-22',0)).rejects.toThrow()
})
