const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ 
            success: false,
            message: 'Access token required' 
        });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
        if (err) {
            if (err.name === 'TokenExpiredError') {
                return res.status(403).json({ 
                    success: false,
                    message: 'Token expired' 
                });
            }
            return res.status(403).json({ 
                success: false,
                message: 'Invalid token' 
            });
        }
        req.user = user;
        next();
    });
};

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                success: false,
                message: 'User not authenticated' 
            });
        }

        if (roles.includes(req.user.role)) {
            next();
        } else {
            return res.status(403).json({ 
                success: false,
                message: 'Not authorized to access this resource' 
            });
        }
    };
};

module.exports = {
    authenticateToken,
    authorize
};
