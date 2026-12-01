import { argv, env } from 'node:process'
import { openApp, respond } from './app.ts'
import { readJson, toConfig } from './config.ts'
import { serve } from './web.ts'

const [, , configPath] = argv
const stored = toConfig(readJson(configPath))
const app = await openApp({ ...stored, database: env[stored.databaseVariable] ?? stored.database })

serve(app.config, (request) => respond(app, request)).listen(app.config.port, app.config.host)
