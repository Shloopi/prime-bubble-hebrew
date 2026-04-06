/**
 * @typedef {Object} AuthSession
 * @property {string} token
 * @property {CurrentUser|null} user
 */

/**
 * @typedef {Object} CurrentUser
 * @property {string} username
 * @property {string} name
 * @property {string} hierarchy
 * @property {string} sn
 * @property {string} role
 * @property {boolean} active
 * @property {string[]} groups
 */

/**
 * @typedef {Object} UserCreatePayload
 * @property {string} username
 * @property {string} hierarchy
 * @property {string} sn
 */

/**
 * @typedef {Object} GroupSummary
 * @property {string} name
 * @property {string} owner
 * @property {string[]} members
 */

/**
 * @typedef {Object} ApprovalRequest
 * @property {string} id
 * @property {string} action
 * @property {string} description
 * @property {string} requester
 * @property {string} target_type
 * @property {string} target_name
 * @property {string} status
 * @property {string} created_at
 * @property {string|null} decided_at
 * @property {string|null} approver
 * @property {Array<Object>} timeline
 */

/**
 * @typedef {Object} SystemUserResponse
 * @property {string} username
 * @property {string} password
 * @property {string} created_at
 */

export {};
