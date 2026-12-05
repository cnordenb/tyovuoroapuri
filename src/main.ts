import { once } from 'node:events'
import process, { argv, env } from 'node:process'
import { format } from 'node:util'
import { closeApp, openApp, respond } from './app.ts'
import { readJson, toConfig } from './config.ts'
import { serve } from './web.ts'

const [, , configPath = ''] = argv
const stops = ['SIGTERM', 'SIGINT']
const stored = toConfig(readJson(configPath))
const app = await openApp({ ...stored, database: env[stored.databaseVariable] ?? stored.database })
const server = serve(app.config, (request) => respond(app, request)).listen(app.config.port, app.config.host)
await once(server, 'listening')
console.log(format(app.config.listeningFormat, app.config.host, app.config.port, app.config.basePath))

await Promise.race(stops.map((signal) => once(process, signal)))
await closeApp(app, server)
