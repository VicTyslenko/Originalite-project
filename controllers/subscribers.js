const Subscriber = require("../models/Subscriber");
const sendMail = require("../commonHelpers/mailSender");
const queryCreator = require("../commonHelpers/queryCreator");
const _ = require("lodash");

// Public endpoint — the email content is fixed here and never taken from the request,
// otherwise anyone could use the shop's mailbox to send arbitrary HTML to any address.
const WELCOME_LETTER = {
  subject: "Welcome to Originalite",
  html: "<p>Thank you for subscribing to the Originalite newsletter!</p>"
};

exports.addSubscriber = (req, res, next) => {
  if (!req.body.email) {
    return res.status(400).json({ message: "Email is required." });
  }

  const subscriberMail = req.body.email;
  const letterSubject = WELCOME_LETTER.subject;
  const letterHtml = WELCOME_LETTER.html;

  // Don't store client-supplied letter fields on the subscriber document.
  delete req.body.letterSubject;
  delete req.body.letterHtml;

  Subscriber.findOne({ email: req.body.email }).then(subscriber => {
    if (subscriber && subscriber.enabled) {
      return res.status(400).json({
        message: `Subscriber with email "${subscriber.email}" is already exists`
      });
    } else if (subscriber && !subscriber.enabled) {
      const initialQuery = _.cloneDeep(req.body);
      const updatedSubscriber = queryCreator(initialQuery);
      updatedSubscriber.enabled = true;

      Subscriber.findOneAndUpdate(
        { email: req.body.email },
        { $set: updatedSubscriber },
        { new: true }
      )
        .then(async subscriber => {
          const mailResult = await sendMail(
            subscriberMail,
            letterSubject,
            letterHtml,
            res
          );
          res.json({
            subscriber,
            mailResult
          });
        })
        .catch(err =>
          res.status(400).json({
            message: `Error happened on server: "${err}" `
          })
        );
    } else {
      const initialQuery = _.cloneDeep(req.body);
      const newSubscriber = new Subscriber(queryCreator(initialQuery));

      newSubscriber
        .save()
        .then(async subscriber => {
          const mailResult = await sendMail(
            subscriberMail,
            letterSubject,
            letterHtml,
            res
          );

          res.json({
            subscriber,
            mailResult
          });
        })
        .catch(err =>
          res.status(400).json({
            message: `Error happened on server: "${err}" `
          })
        );
    }
  });
};

exports.updateSubscriberById = (req, res, next) => {
  const subscriberMail = req.body.email;
  const letterSubject = req.body.letterSubject;
  const letterHtml = req.body.letterHtml;

  if (!letterSubject) {
    return res.status(400).json({
      message:
        "This operation involves sending a letter to the client. Please provide field 'letterSubject' for the letter."
    });
  }

  if (!letterHtml) {
    return res.status(400).json({
      message:
        "This operation involves sending a letter to the client. Please provide field 'letterHtml' for the letter."
    });
  }

  Subscriber.findOne({ _id: req.params.id })
    .then(subscriber => {
      if (!subscriber) {
        return res.status(400).json({
          message: `Subscriber with _id "${req.params.id}" is not found.`
        });
      } else {
        const initialQuery = _.cloneDeep(req.body);
        const updatedSubscriber = queryCreator(initialQuery);

        Subscriber.findOneAndUpdate(
          { _id: req.params.id },
          { $set: updatedSubscriber },
          { new: true }
        )
          .then(async subscriber => {
            const mailResult = await sendMail(
              subscriberMail,
              letterSubject,
              letterHtml,
              res
            );

            res.json({
              subscriber,
              mailResult
            });
          })
          .catch(err =>
            res.status(400).json({
              message: `Error happened on server: "${err}" `
            })
          );
      }
    })
    .catch(err =>
      res.status(400).json({
        message: `Error happened on server: "${err}" `
      })
    );
};

exports.updateSubscriberByEmail = (req, res, next) => {
  const subscriberMail = req.params.email;
  const letterSubject = req.body.letterSubject;
  const letterHtml = req.body.letterHtml;

  if (!letterSubject) {
    return res.status(400).json({
      message:
        "This operation involves sending a letter to the client. Please provide field 'letterSubject' for the letter."
    });
  }

  if (!letterHtml) {
    return res.status(400).json({
      message:
        "This operation involves sending a letter to the client. Please provide field 'letterHtml' for the letter."
    });
  }

  Subscriber.findOne({ email: req.params.email })
    .then(subscriber => {
      if (!subscriber) {
        return res.status(400).json({
          message: `Subscriber with _id "${req.params.email}" is not found.`
        });
      } else {
        const initialQuery = _.cloneDeep(req.body);
        const updatedSubscriber = queryCreator(initialQuery);

        Subscriber.findOneAndUpdate(
          { email: req.params.email },
          { $set: updatedSubscriber },
          { new: true }
        )
          .then(async subscriber => {
            const mailResult = await sendMail(
              subscriberMail,
              letterSubject,
              letterHtml,
              res
            );

            res.json({
              subscriber,
              mailResult
            });
          })
          .catch(err =>
            res.status(400).json({
              message: `Error happened on server: "${err}" `
            })
          );
      }
    })
    .catch(err =>
      res.status(400).json({
        message: `Error happened on server: "${err}" `
      })
    );
};

exports.getSubscribers = (req, res, next) => {
  Subscriber.find()
    .then(subscribers => res.json(subscribers))
    .catch(err =>
      res.status(400).json({
        message: `Error happened on server: "${err}" `
      })
    );
};

exports.getSubscriber = (req, res, next) => {
  Subscriber.findOne({ email: req.params.email })
    .then(subscriber => {
      if (!subscriber) {
        return res.status(400).json({
          message: `Subscriber with _id "${req.params.email}" is not found.`
        });
      } else {
        res.json(subscriber);
      }
    })
    .catch(err =>
      res.status(400).json({
        message: `Error happened on server: "${err}" `
      })
    );
};
