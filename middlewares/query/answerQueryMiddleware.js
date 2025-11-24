const asyncErrorWrapper = require("express-async-handler");
const { searchHelper, paginationHelper } = require("./queryMiddlewareHelper");

const answerQueryMiddleware = (model) =>
  asyncErrorWrapper(async (req, res, next) => {

    const query = searchHelper("content", null, req);

    const { page, limit, skip } = paginationHelper(req);

    const total = await model.countDocuments(query);

    const answers = await model.find(query)
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(total / limit);

    res.queryResults = {
      success: true,
      count: answers.length,
      total,
      currentPage: page,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      data: answers,
    };

    next();
  });

module.exports = answerQueryMiddleware;