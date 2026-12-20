import httpStatus from "http-status";
import { User } from "../models/user.model.js";
import bcrypt, { hash } from "bcrypt"

import crypto from "crypto"
import { Meeting } from "../models/meeting.model.js";



const login = async (req, res) => {

    const { username, password } = req.body;

    console.log("Username from frontend:", username);
    console.log("Password from frontend:", password);

    if (!username || !password) {
        return res.status(400).json({ message: "Please Provide" });
    }

    try {
        const user = await User.findOne({ username });

        console.log("User found:", user);

        if (!user) {
            return res.status(404).json({ message: "User Not Found" });
        }

        console.log("Stored password:", user.password);

        let isPasswordCorrect = await bcrypt.compare(password, user.password);

        console.log("Password Match:", isPasswordCorrect);

        if (isPasswordCorrect) {
            let token = crypto.randomBytes(20).toString("hex");

            user.token = token;
            await user.save();

            return res.status(200).json({ token });
        } else {
            return res.status(401).json({ message: "Invalid Username or password" });
        }

    } catch (e) {
        console.log(e);
        return res.status(500).json({ message: `Something went wrong ${e}` });
    }
}

const register = async (req, res) => {
    const { name, username, password } = req.body;

    try {
        // Check if user already exists
        const existingUser = await User.findOne({ username });

        if (existingUser) {
            return res.status(httpStatus.FOUND).json({
                message: "User already exists"
            });
        }

        // Debug logs
        console.log("Password received:", password);

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        console.log("Generated Hash:", hashedPassword);

        // Verify the hash
        const isMatch = await bcrypt.compare(password, hashedPassword);
        console.log("Immediate Compare:", isMatch);

        // Save user
        const newUser = new User({
            name,
            username,
            password: hashedPassword
        });

        await newUser.save();

        return res.status(httpStatus.CREATED).json({
            message: "User Registered"
        });

    } catch (e) {
        console.log(e);
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Something went wrong"
        });
    }
};


const getUserHistory = async (req, res) => {
    const { token } = req.query;

    try {
        const user = await User.findOne({ token: token });
        const meetings = await Meeting.find({ user_id: user.username })
        res.json(meetings)
    } catch (e) {
        res.json({ message: `Something went wrong ${e}` })
    }
}

const addToHistory = async (req, res) => {
    const { token, meeting_code } = req.body;

    try {
        const user = await User.findOne({ token: token });

        const newMeeting = new Meeting({
            user_id: user.username,
            meetingCode: meeting_code
        })

        await newMeeting.save();

        res.status(httpStatus.CREATED).json({ message: "Added code to history" })
    } catch (e) {
        res.json({ message: `Something went wrong ${e}` })
    }
}


export { login, register, getUserHistory, addToHistory }