/**
 * RBAC Middleware
 * Allows access if the user's role is included in the allowedRoles array.
 * @param {Array} allowedRoles - roles that can access the route ('Admin', 'Manager', 'Member')
 */
const authorize = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authorized, no user found' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: `User role '${req.user.role}' is not authorized to access this resource` 
            });
        }

        next();
    };
};

module.exports = { authorize };
