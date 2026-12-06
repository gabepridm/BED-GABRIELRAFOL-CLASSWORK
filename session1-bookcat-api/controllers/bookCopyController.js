// controllers/bookCopyController.js
const Joi = require('joi');
const bookCopyModel = require('../models/bookCopyModel');
const bookModel = require('../models/bookModel');
const copySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).required()
});
const addCopySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).max(255).required(),   // tinyint: 0 to 255
  rentalRate: Joi.number().min(2.5).required(),                 // CHECK (RentalRate >= 2.50)
});


async function getCopy(req, res) {
    try {
        const result = await bookCopyModel.getCopy(
            req.params.isbn,
            req.params.copyNo
        );

        if (result.length === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(result[0]);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function updateRate(req, res) {
    try {
        const result = await bookCopyModel.updateRate(
            req.params.isbn,
            req.params.copyNo,
            req.body.rentalRate
        );

        if (result.length === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(result[0]);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function deleteCopy(req, res) {
    try {
        const result = await bookCopyModel.deleteCopy(
            req.params.isbn,
            req.params.copyNo
        );

        if (result === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(204).send();

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function rentCopy (req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const isbn = value.isbn;
  const copyNo = value.copyNo;
  try {
    const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);

    if (available === null) return res.status(404).json({ error: 'Not found' });
    if (available === false) return res.status(409).json({ error: 'Copy is already rented' });

    await bookCopyModel.markRented(value.isbn, value.copyNo);

    res.status(200).json({ ISBN: value.isbn, copyNo: value.copyNo, Status: 'M' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

async function returnCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);
    if (available === null) return res.status(404).json({ error: 'Not found' });
    if (available === true) return res.status(409).json({ error: 'Copy is not rented' });
    await bookCopyModel.markReturned(value.isbn, value.copyNo);
    res.status(200).json({ ISBN: value.isbn, copyNo: value.copyNo, Status: 'D' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};


/* 1: They get the status code of 500.
   2: The line of: const copy = await bookCopyModel
   .addCopy(value.isbn, value.copyNo, value.rentalRate);
   fails because the API checks whether copy already exists using getCopy().
   It does not check whether the book exists, so no 404 is returned, SQL Server
   has the function to reject the INSERT because the ISBN given does not exist in Book.
   The error is caught by catch (err) which returns 500.
   3: The two lines missing are:
   const book = await bookModel.getBookByIsbn(value.isbn);
   if (book === null) return res.status(404).json({ error: 'Not found' });
   They go directly under the try {} line.
   */

async function createCopy(req, res) {
  const body = req.body || {};            // no JSON body? still a 400
  const { error, value } = addCopySchema.validate({
    isbn: req.params.isbn,                // from the URL
    copyNo: body.copyNo,                  // from the body
    rentalRate: body.rentalRate,          // from the body
  });
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const book = await bookModel.getBookByIsbn(value.isbn);
    if (book === null) return res.status(404).json({ error: 'Not found' });

    const existing = await bookCopyModel.getCopy(value.isbn, value.copyNo);
    if (existing !== null) return res.status(409).json({ error: 'Copy already exists' });

    const copy = await bookCopyModel.addCopy(value.isbn, value.copyNo, value.rentalRate);
    res.status(201).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

module.exports = {getCopy, updateRate, deleteCopy, rentCopy, returnCopy, createCopy}