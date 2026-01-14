const mongoose = require('mongoose')
const Initdata = require("./data.js")
const Listing =  require('../models/listing.js')


const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust"
main()
.then(()=>{
    console.log('Connection Successfull!')
})
.catch((err)=> console.log(err))

async function main() {
   await mongoose.connect(MONGO_URL);
}


const initDB = async ()=>{
    await Listing.deleteMany({})
    await Listing.insertMany(Initdata.data)
    console.log('data succefuy')

}

initDB()