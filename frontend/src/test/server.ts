import { setupServer } from 'msw/node'

/** 테스트마다 server.use(...)로 필요한 핸들러를 등록한다. */
export const server = setupServer()
