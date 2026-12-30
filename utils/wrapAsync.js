function warpAsync(fn) {
  return function (req, res, next) {
    fn(req, res, next).catch((err) => next(err));
  };
}

module.exports = warpAsync;

// wrapAsync Will Be added To Every Asynchronous Call That Can Cause Errors. So
// wrapAsync Will Handle It.
