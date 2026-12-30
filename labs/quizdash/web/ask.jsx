import React from 'react'
import {asset} from '../public/lobby.js'
import {Action,Hills,painted} from './ui'

/** Dash looks over a hill. `face` is sad, think or wow: see crayons/scenes/start.js. */
const Peek=({face,paint})=><div className="askArt" style={painted(paint)} aria-hidden="true"><img src={asset(`art/scenes/ask-${face}.webp`)} alt=""/><Hills/></div>

/**
 * Something to confirm, or to be told. The game's own version of a browser alert.
 * `yes` and `no` are the words on the buttons. Each does an action from public/app.js, or calls `onYes` and `onNo`. Without `yes` there is nothing to decide.
 */
export function Ask({face='think',paint='Mixed',title,note,yes,no=yes?'Cancel':'OK',act,danger=true,busy,onYes,onNo}) {
  return <div className="askBody">
    <Peek face={face} paint={paint}/>
    <h2>{title}</h2><p>{note}</p>
    <div className="askStack">
      {yes&&<Action action={act??'tap'} className={'chunky'+(danger?' danger':'')} disabled={busy} onClick={onYes}>{yes}</Action>}
      <Action action={onNo?'tap':'close'} className={'chunky'+(yes?' calm':'')} disabled={busy} onClick={onNo}>{no}</Action>
    </div>
  </div>
}
