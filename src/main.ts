import { argv } from 'node:process'
import { openApp, respond } from './app.ts'
import { readJson, toConfig } from './config.ts'
import { serve } from './web.ts'

const [, , configPath] = argv
const app = openApp(toConfig(readJson(configPath)))

serve(app.config, (request) => respond(app, request)).listen(app.config.port, app.config.host)
