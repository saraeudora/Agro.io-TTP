const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { GoogleGenerativeAI } = require("@google/generative-ai");


const app = express();

app.use(cors());
app.use(express.json());


// Gemini connection
const genAI = new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY
);


const model = genAI.getGenerativeModel({
    model:"gemini-1.5-flash"
});



app.post("/chat", async(req,res)=>{

    try{

        const userMessage = req.body.message;


        const prompt = `
You are Agro.io Smart Agriculture Assistant.

Help farmers with:
- crop recommendation
- irrigation advice
- fertilizer guidance
- pest monitoring
- soil and weather analysis

Give simple and practical farming advice.

User question:
${userMessage}
`;



        const result = await model.generateContent(prompt);


        const response =
        result.response.text();


        res.json({
            reply:response
        });


    }
    catch(error){

        console.log(error);

        res.status(500).json({
            error:"Gemini AI error"
        });

    }

});



app.listen(5000,()=>{

console.log(
"Gemini AI server running on port 5000"
);

});