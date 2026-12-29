// The sync service's Worker (pop-up-maze-sync): requests are checked in api.js, and each player's record lives in a Durable
// Object of its own (profile.js). Only handlers and classes may be exported here, so everything else stays in those files.
import { handle } from './api.js';
export { Profile, Limiter, Space } from './profile.js';
export default { fetch: handle };
