const express = require("express");
const axios = require("axios");

const router = express.Router();

router.get("/live", async (req, res) => {
    try {
        const response = await axios.get(
            `https://api.cricapi.com/v1/currentMatches?apikey=${process.env.CRICAPI_KEY}&offset=0`
        );

        res.json(response.data);
    } catch (error) {
        res.status(500).json({
            error: "Unable to fetch cricket data",
            details: error.message,
        });
    }
});

module.exports = router;