const sendJwtToClient = (user, res) => {
  const token = user.generateJwtFromUser();

  const { JWT_COOKIE, NODE_ENV } = process.env;

  const userData = {
    _id: user._id,
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department || "",
    branch: user.branch || "",
    reputation: user.reputation,
    profile_image: user.profile_image,
    savedQuestions: user.savedQuestions || [],
    savedAnswers: user.savedAnswers || [],
    createdAt: user.createdAt,
  };

  return res
    .status(200)
    .cookie("access_token", token, {
      httpOnly: true,
      expires: new Date(Date.now() + parseInt(JWT_COOKIE) * 1000),
      secure: NODE_ENV === "development" ? false : true,
    })
    .json({
      success: true,
      access_token: token,
      data: userData,
    });
};

const getTokenFromCookies = (req) => {
  const cookieHeader = req.headers?.cookie;

  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(";").map((cookie) => cookie.trim());
  const accessCookie = cookies.find((cookie) =>
    cookie.startsWith("access_token=")
  );

  if (!accessCookie) {
    return null;
  }

  const [, value] = accessCookie.split("=");

  return value ? decodeURIComponent(value) : null;
};

const hasBearerToken = (req) => {
  return (
    typeof req.headers?.authorization === "string" &&
    req.headers.authorization.startsWith("Bearer ")
  );
};

const isTokenIncluded = (req) => {
  return hasBearerToken(req) || Boolean(getTokenFromCookies(req));
};

const getAccessTokenFromHeader = (req) => {
  if (hasBearerToken(req)) {
    return req.headers.authorization.split(" ")[1];
  }

  return getTokenFromCookies(req);
};

module.exports = {
  sendJwtToClient,
  isTokenIncluded,
  getAccessTokenFromHeader,
};
