const asyncErrorWrapper = require("express-async-handler");
const { searchHelper, sortHelper, paginationHelper, populateHelper, dateRangeHelper, minLikesHelper, minAnswersHelper } = require("./queryMiddlewareHelper");

const questionQueryMiddleware = (model, options) =>
  asyncErrorWrapper(async (req, res, next) => {

    let query = searchHelper("title", "content", req);

    // Çözülmüş/çözülmemiş filtreleme
    if (req.query.solved === "true" || req.query.sort === "solved") {
      query.solved = true;
    } else if (req.query.solved === "false" || req.query.sort === "unsolved") {
      query.solved = false;
    }

    // Gelişmiş filtreleme
    query = dateRangeHelper(query, req);
    query = minLikesHelper(query, req);
    query = minAnswersHelper(query, req);

    const sortType = req.query.sort || req.query.sortBy || "newest";
    const sortCriteria = sortHelper(sortType);

    const { page, limit, skip } = paginationHelper(req);

    const total = await model.countDocuments(query);

    let mongooseQuery = model.find(query)
      .sort(sortCriteria)
      .skip(skip)
      .limit(limit);

    if (options && options.population) {
      mongooseQuery = populateHelper(mongooseQuery, options.population);
    }

    const results = await mongooseQuery;
    const totalPages = Math.ceil(total / limit);

    res.queryResults = {
      success: true,
      count: results.length,
      total,
      currentPage: page,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      sortType,
      data: results
    };

    next();
  });

module.exports = questionQueryMiddleware;