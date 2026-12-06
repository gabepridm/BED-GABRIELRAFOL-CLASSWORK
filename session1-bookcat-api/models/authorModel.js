const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllAuthors() {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request().query(
            'SELECT AuthorID, Name FROM Author'
        );

        return result.recordset;

    } finally {
        if (connection) await connection.close();
    }
}

async function getAuthorById(authorID) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();
        request.input('id', sql.Int, authorID);

        const sqlQuery = `SELECT AuthorID, Name
                          FROM Author
                          WHERE AuthorID = @id`;

        const result = await request.query(sqlQuery);

        return result.recordset;

    } finally {
        if (connection) await connection.close();
    }
}

async function createAuthor(id, name) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();
        request.input('id', sql.Int, id);
        request.input('name', sql.VarChar(100), name);

        const sqlQuery =
            'INSERT INTO Author (AuthorID, Name) ' +
            'OUTPUT INSERTED.* VALUES (@id, @name)';

        const result = await request.query(sqlQuery);

        return result.recordset[0];

    } finally {
        if (connection) await connection.close();
    }
}

async function updateAuthor(id, name) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();
        request.input('id', sql.Int, id);
        request.input('name', sql.VarChar(100), name);

        const sqlQuery = `UPDATE Author
                          SET Name = @name
                          WHERE AuthorID = @id`;

        const result = await request.query(sqlQuery);

        return result.rowsAffected[0];

    } finally {
        if (connection) await connection.close();
    }
}

async function deleteAuthor(id) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();
        request.input('id', sql.Int, id);

        const sqlQuery = 'DELETE FROM Author WHERE AuthorID = @id';

        const result = await request.query(sqlQuery);

        return result.rowsAffected[0];

    } finally {
        if (connection) await connection.close();
    }
}

module.exports = { getAllAuthors, getAuthorById, createAuthor, updateAuthor, deleteAuthor };