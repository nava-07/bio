import {writeFile} from 'node:fs/promises'
import snapshot from './snapshot.json' with {type:'json'}
import {initial,publish} from './content.js'

await writeFile(new URL('../frontend/src/lib/fallback.json',import.meta.url),
  JSON.stringify(publish(initial,snapshot),null,2)+'\n')
