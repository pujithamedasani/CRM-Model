const express  = require('express');
const { body } = require('express-validator');
const Role     = require('../models/Role.model');
const User     = require('../models/User.model');
const { authenticate, authorize } = require('../../../../shared/src/middleware/auth');
const { validate }     = require('../../../../shared/src/utils/validators');
const { sendSuccess, sendCreated, sendError } = require('../../../../shared/src/utils/response');
const { HTTP_STATUS }  = require('../../../../shared/src/constants/statusCodes');
const { ROLE_PERMISSIONS } = require('../../../../shared/src/constants/permissions');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/', async (_req, res, next) => {
  try {
    const roles = await Role.find().sort({ name: 1 });
    sendSuccess(res, roles, 'Roles retrieved');
  } catch (err) { next(err); }
});

router.post('/',
  [
    body('name').trim().notEmpty().toLowerCase().withMessage('Role name required'),
    body('displayName').trim().notEmpty().withMessage('Display name required'),
    body('permissions').optional().isArray(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, displayName, description, permissions = [] } = req.body;
      const role = await Role.create({ name, displayName, description, permissions });
      sendCreated(res, role, 'Role created');
    } catch (err) { next(err); }
  },
);

router.put('/:id',
  [body('permissions').isArray().withMessage('Permissions must be an array')],
  validate,
  async (req, res, next) => {
    try {
      const role = await Role.findByIdAndUpdate(
        req.params.id,
        { permissions: req.body.permissions, displayName: req.body.displayName },
        { new: true, runValidators: true },
      );
      if (!role) return sendError(res, 'Role not found', HTTP_STATUS.NOT_FOUND);


      await User.updateMany({ role: role.name }, { permissions: req.body.permissions });

      sendSuccess(res, role, 'Role updated and permissions synced to users');
    } catch (err) { next(err); }
  },
);

router.delete('/:id', async (req, res, next) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) return sendError(res, 'Role not found', HTTP_STATUS.NOT_FOUND);
    if (role.isSystem) return sendError(res, 'Cannot delete a system role', HTTP_STATUS.FORBIDDEN);

    await role.deleteOne();
    sendSuccess(res, null, 'Role deleted');
  } catch (err) { next(err); }
});

router.get('/defaults', (_req, res) => {
  sendSuccess(res, ROLE_PERMISSIONS, 'Default role permissions');
});

module.exports = router;
