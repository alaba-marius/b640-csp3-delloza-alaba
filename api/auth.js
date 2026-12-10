const jwt = require("jsonwebtoken");

const secret = process.env.JWT_SECRET || "ECommerceAPI";

function createAccessToken(user) {
  return jwt.sign({ id: user._id, email: user.email, isAdmin: user.isAdmin }, secret, {});
}

function verify(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const token = authHeader.split(" ")[1];
  try {
    req.user = jwt.verify(token, secret);
    next();
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

function verifyAdmin(req, res, next) {
  if (req.user && req.user.isAdmin === true) {
    return next();
  }
  return res.status(403).json({ auth: "Failed", message: "Action Forbidden" });
}

const errorHandler = (err, req, res, next) => {

	console.error(err);

	const statusCode = err.status || 500;

	const errorMessage = err.message || 'Internal Server Error';

	res.status(statusCode).json({
		error: {
			message: errorMessage,
			errorCode: err.code || 'SERVER_ERROR',
			details: err.details || null
		}
	});
};
module.exports = { createAccessToken, verify, verifyAdmin, errorHandler };
