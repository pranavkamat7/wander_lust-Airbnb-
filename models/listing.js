const mongoose = require('mongoose')
const Schema = mongoose.Schema;


const listingSchema =  new Schema({
    title: {
        type: String, 
        required: true
    },
    description: String,
    image: {
        type: String, 
        default: "https://unsplash.com/photos/brown-wooden-bench-on-beach-during-daytime-KVym2PAn1gA",
        set:(v)=> v === ""? "https://unsplash.com/photos/brown-wooden-bench-on-beach-during-daytime-KVym2PAn1gA" : v,
    },
    price : Number,
    location: String,
    country: String
})

const Listing = mongoose.model('Listing',listingSchema)

module.exports = Listing