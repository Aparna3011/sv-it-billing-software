const { getDb } = require('../db/database');

function log(action, { actorUserId = null, entityType = null, entityId = null, message = '' } = {}) {
  getDb().prepare(`
    INSERT INTO activity_logs (actor_user_id, action, entity_type, entity_id, message)
    VALUES (?, ?, ?, ?, ?)
  `).run(actorUserId, action, entityType, entityId, message);
}

module.exports = { log };
