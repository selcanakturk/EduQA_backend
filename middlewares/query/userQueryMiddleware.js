const asyncErrorWrapper = require("express-async-handler");
const { searchHelper, paginationHelper } = require("./queryMiddlewareHelper");

const userQueryMiddleware = (model) =>
  asyncErrorWrapper(async (req, res, next) => {

    const query = searchHelper("name", null, req);

    const { page, limit, skip } = paginationHelper(req);

    const total = await model.countDocuments(query);

    const users = await model
      .find(query)
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(total / limit);

    res.queryResults = {
      success: true,
      count: users.length,
      total,
      currentPage: page,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      data: users,
    };

    next();
  });

module.exports = userQueryMiddleware;