async function paginate(model, { page = 1, limit = 10, sort = 'createdAt', order = 'DESC' }) {
  const offset = (page - 1) * limit;

  const { count, rows } = await model.findAndCountAll({
    order: [[sort, order]],
    limit,
    offset,
  });

  return {
    data: rows,
    total: count,
    totalPages: Math.ceil(count / limit),
    currentPage: page,
  };
}

module.exports = paginate;
