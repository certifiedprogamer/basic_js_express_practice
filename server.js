

const fs = require("fs");
const express = require("express");
const { error } = require("console");
const { type } = require("os");
const { isNumberObject } = require("util/types");
const e = require("express");
const app = express(); 
const PORT = 3000;
let data = JSON.parse(fs.readFileSync("data.json"));
app.use(express.json())

/*
Starter Template: REST API Practice (GET / POST / DELETE)

Your job is to build a simple Express API that reads from and writes to data.json.

You are NOT allowed to use a database for this. You MUST load and save JSON from the file.

Data shape (each item):
- id (number)
- name (string)
- category (string)
- price (number)

--------------------------------------------------------------------
SETUP TASKS (do these first)
--------------------------------------------------------------------

1) Create a Node project in this folder (package.json).
2) Install Express.
3) Import the built-in file system module.
4) Load data.json into a variable when the server starts.
5) Add JSON middleware so your server can read req.body.
6) Start the server on port 3000 and print the URL in the terminal.

--------------------------------------------------------------------
EXERCISE 1 — GET all items
--------------------------------------------------------------------

Create a GET endpoint that returns the full list of items from memory.

--------------------------------------------------------------------
EXERCISE 2 — GET item by id (route param)
--------------------------------------------------------------------

Create a GET endpoint that uses a route parameter for id.
If the item exists, return it.
If it does not exist, return a 404 status and a JSON error message.

--------------------------------------------------------------------
EXERCISE 3 — GET items by category (route param)
--------------------------------------------------------------------

Create a GET endpoint that returns only items matching a category.
Match should be case-insensitive.

--------------------------------------------------------------------
EXERCISE 4 — GET search using query params
--------------------------------------------------------------------

Create a GET endpoint that uses query parameters to filter items.
Support:
- name (partial match)
- maxPrice (price <= value)

--------------------------------------------------------------------
EXERCISE 5 — POST create a new item
--------------------------------------------------------------------

Create a POST endpoint that adds a new item.
Required fields: id, name, category, price.
Save changes back to data.json.

--------------------------------------------------------------------
EXERCISE 6 — POST validation
--------------------------------------------------------------------

Add validation:
- id must be a number
- price must be a number
- name must not be empty
- category must not be empty
Return 400 if validation fails.

--------------------------------------------------------------------
EXERCISE 7 — Prevent duplicate ids
--------------------------------------------------------------------

Reject POST requests where the id already exists.
Return 400 and do not modify the file.

--------------------------------------------------------------------
EXERCISE 8 — DELETE item by id
--------------------------------------------------------------------

Create a DELETE endpoint that removes an item by id.
Return 404 if not found.
Save changes to data.json.

--------------------------------------------------------------------
EXERCISE 9 — DELETE by category
--------------------------------------------------------------------

Create a DELETE endpoint that removes ALL items in a category.
Return how many were removed.
Save changes to data.json.

--------------------------------------------------------------------
EXERCISE 10 — GET /summary endpoint
--------------------------------------------------------------------

Create a GET endpoint that returns:
- totalItems
- uniqueCategories
- allIds

--------------------------------------------------------------------
BONUS:
--------------------------------------------------------------------
Standardize error responses and success responses.
Add logging middleware that prints method, route, and timestamp.
*/
function getItems(){
    return [...new Set(data.map((item) => item.name))];
}

function getItemByID(id){
    return data.filter((item) => item.id == id)
}

function getItemByCategory(category){
    return data.filter(item => item.category.toLowerCase() === category.toLowerCase())
}

app.get("/", (req, res) => {
    res.send(getItems());
});

app.get("/id/:id", (req, res) => {
    let item = getItemByID(req.params.id)
    console.log(item)
    if (item.length > 0)
        res.send(item);

    else {
        res.status(400).send({
    msg: `Item with id ${req.params.id} doesn't exist`})}
});

app.get("/category/:category", (req, res)=> {
    const category = req.params.category;
    results = getItemByCategory(category)
    if (results.length > 0)
        res.send(results)
    else
        res.status(400).send({
            msg: `No items with category "${category}" could be found.`
        })
    })

app.get("/search/", (req, res)=> {
    const {search, maxprice} = req.query;
    if(search){
        results = data.filter(item => item.name.toLowerCase().includes(search.toLowerCase()));
        if (maxprice){
            results = results.filter(item => item.price < maxprice)
            };
        }
        res.send(results)
    })

app.post("/", (req, res) =>{
    const {id, name, category, price} = req.body
    if (id && name && category && price){
        if (typeof id === "number" && typeof name === "string" && typeof category === "string" && typeof price === "number"){
            let idCheck = getItemByID(id)
            if (idCheck.length < 1){
        data.push({
            id: id,
            name: name,
            category: category,
            price: price
        })
        fs.writeFileSync("data.json", JSON.stringify(data))
        res.send({ msg: "Added" })}
        else{
            res.status(400).send({
                msg: `Item with id: ${id} already exists`
            })
        }
    }
        else{
            res.status(400).send({
                msg: "One or more item values are not of the right type"
            })
        }
    }
    else{
        res.status(400).send({
            msg: "Item must have id, name, category, and price."
        })
    }
})


app.delete("/id/:id", (req, res) =>{
    let newData = data.filter(item => item.id != req.params.id)
    let itemsCheck = getItemByID(req.params.id)
    if (itemsCheck.length > 0){
        fs.writeFileSync("data.json", JSON.stringify(newData))
        res.send({ msg: `item with id ${req.params.id} removed` })}
    else {
        res.status(404).send({
            msg: `Item with id ${req.params.id} doesn't exist`})}
    }
)

app.delete("/category/:category", (req, res) => {
    let newData = data.filter(item => item.category.toLowerCase() != req.params.category.toLowerCase())
    let itemsCheck = getItemByCategory(req.params.category)
    if (itemsCheck.length >= 1){
        fs.writeFileSync("data.json", JSON.stringify(newData))
        res.send({ msg: `items with category ${req.params.category} removed.`})
    }
    else{
        res.status(404).send({
            msg: `items with category ${req.params.category} do not exist`
        })
    }
})

app.get("/summary", (req, res) => {
    let totalItems = data.length
    let uniqueCategories = []
    data.forEach(item => {
        if (uniqueCategories.some(c => c === item.category)){
        }
        else{
            uniqueCategories.push(item.category)
        }})
    let allIds = []
    data.forEach(item => {
        if (allIds.some(c => c === item.id)){
        }
        else{
            allIds.push(item.id)
        }})
    res.send({
        msg: `Total items: ${totalItems}  Unique categories: ${uniqueCategories}  All IDs: ${allIds}`
    })


})

app.listen(PORT, () => {
    console.log(`Server listening as http://localhost:${PORT}`);
});