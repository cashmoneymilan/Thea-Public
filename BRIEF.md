# Thea public boards

## Goal
Try a real shopping decision straight from a link, with no account.

## Status
Five existing preview boards use the original canvas, cards, balance controls and typography. Choices persist in this browser. The Summer board passed the considering, commit, reload and undo checks. Board switching and phone and desktop layouts were checked locally. [Public boards](https://thea-boards.vercel.app/) reached production. Commitment, reload, undo and all 52 images across five boards were verified on the live deployment.

## Decisions
Keep this frontend separate from the original account service. Convert item prices into the fund currency with the preview’s fixed sample rates. Only committed items affect the balance.

## Parked
Live rates, account synchronization and imports.
