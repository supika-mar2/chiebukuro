require("dotenv").config();
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var deleteRouter = require('./routes/delete');
var updateRouter = require('./routes/update');
var detailRouter = require('./routes/detail');
var answerRouter = require('./routes/answer');
var authRouter = require('./routes/auth');
var notificationRouter = require('./routes/notification');

var app = express();

const session = require("express-session");
const pg = require("pg");
const PgSession = require("connect-pg-simple")(session);

app.set("trust proxy", 1);

app.use(session({
  store: new PgSession({
    pool: new pg.Pool({
      connectionString: process.env.DATABASE_URL
    }),
    createTableIfMissing: true
  }),

  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,

  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 24
  }
}));

app.use(function (req, res, next) {
  res.locals.userId = req.session.userId;
  res.locals.username = req.session.username;
  next();
});

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/delete', deleteRouter);
app.use('/update', updateRouter);
app.use('/detail', detailRouter);
app.use('/answer', answerRouter);
app.use('/auth', authRouter);
app.use('/notification', notificationRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
