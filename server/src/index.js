import { readConfig } from './config.js'
import { createApp } from './app.js'

const config = readConfig()
createApp().listen(config.port, '127.0.0.1', () => {
  console.log('Sweety API listening on port ' + config.port)
})
