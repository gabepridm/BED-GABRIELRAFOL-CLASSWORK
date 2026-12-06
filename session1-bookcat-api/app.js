// app.js 
const express = require('express');
const bookCopyModel = require('./models/bookCopyModel')
const bookCopyController = require('./controllers/bookCopyController')
const bookModel = require('./models/bookModel')
const bookController = require('./controllers/bookController')
const authorModel = require('./models/authorModel')
const authorController = require('./controllers/authorController')
// still needed: the Authors route below is written inside app.js
const dbConfig = require("./dbConfig");
const sql = require('mssql');  
  
const app = express();
app.use(express.json());

app.get('/', (req, res) => {
res.send('Welcome to the Book Category API');
});

app.get('/categories', (req, res) => {
    res.json([
        { id: 1, name: 'Fiction' },
        { id: 2, name: 'Non-Fiction' },
        { id: 3, name: 'Biography' }
    ]);
});

app.get('/about', (req, res) => {
    res.send('Hi my name is Gabriel Rafol and I am a Year 1 student studying Information Technology at Ngee Ann Polytechnic!')
});

// GET all authors
app.get('/authors', authorController.getAllAuthors)

// GET /authors/:id

app.get('/authors/:id', authorController.getAuthorById)

// POST /authors - insert a new row

app.post("/authors", authorController.createAuthor)

// PUT /authors/:id - update an existing row

app.put("/authors/:id", authorController.updateAuthor)

// DELETE /authors/:id - remove a row
app.delete("/authors/:id", authorController.deleteAuthor)

// GET all books
app.get('/books', bookController.getAllBooks)

// GET one book by ISBN
app.get('/books/:isbn', bookController.getBookByIsbn)

// POST a new book and its author, in one transaction
app.post('/books', bookController.createBook)

// GET one copy of a book
app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy)

// PUT: change one copy's rental rate
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRate)

// DELETE one copy of a book
app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy)

/* The check helper (Lab 8) + validate the rent route (Lab 9)
(Lab 8) checkAvailable looks the copy up. It gives back null if there is no such copy,
true if it is free (Status 'D') and false if it is taken. 
(Lab 9) replacing the two lines that read isbn and copyNo */


/* The write helper
markRented sets the copy's Status to 'M'. */


/* The return helper
Adding this next to markRented sets Status back to 'D'.*/


/* The rent route
The route calls the check, reads its answer, and only then calls the write. */


app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy)

/* The return route
Same shape as rent, the other way round: a copy that is already free can't be returned. */

app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy)

app.post('/books/:isbn/copies', bookCopyController.createCopy);


app.listen(3000, async () => {
console.log('Listening on port 3000');

try {
    let dbConnection = await sql.connect(dbConfig)
    let result = (await dbConnection.request().query('SELECT @@SERVERNAME AS ServerName'));
    let serverInstance = result.recordset[0].ServerName
    console.log("Established connection to Database " + serverInstance);
} catch (err) {
        console.error("Database connection failed:", err);
}
});

