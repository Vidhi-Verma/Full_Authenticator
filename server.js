import express from 'express'
import mongoose from 'mongoose'
import multer from 'multer'
import path from 'path'
import { User } from './models/Url.js';
import { v2 as cloudinary } from 'cloudinary';
cloudinary.config({
    cloud_name: 'duftcuhed',
    api_key: '117193549866425',
    api_secret: "fIzErguBVGUBQw4ms3WLfotwLOA",
});

const app = express();

app.use(express.urlencoded({extended:true}))

app.use(express.static('public'));// middleware to serve static file like css

mongoose.connect("mongodb://127.0.0.1:27017/fullauthenticator",
    {
        dbName: "user",
    }
)
    .then(() => console.log(`MongoDb connected..!`))
    .catch((err) => console.log(err));

// Make route to render your login.ejs file 
app.get('/', (req, res) => {
    res.render("login.ejs", { url: null })
});
// Make route to render your register.ejs file 
app.get('/register', (req, res) => {
    res.render("register.ejs", { url: null })
});

const storage = multer.diskStorage({
    // destination: "./public/uploads",
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + path.extname(file.originalname);
        cb(null, file.fieldname + "-" + uniqueSuffix);
    },
});

const upload = multer({ storage: storage })

app.post('/register', upload.single('file'), async (req, res) => {
    const file = req.file.path;
    const { name, email, password } = req.body;

    const cloudinaryRes = await cloudinary.uploader.upload(file, {
        folder: "Image_Uploader",
    })

    // Creating User
    const db = await User.create({
        name,
        email,
        password,
        filename: file.originalname,
        public_id: cloudinaryRes.public_id,
        imgUrl: cloudinaryRes.secure_url,
    });

    res.redirect('/')
  //  res.render("register.ejs", { url: cloudinaryRes.secure_url })
    //  res.json({ message: 'File Uploaded Successfully!', cloudinaryRes })

});

app.post('/login',async(req,res)=>{
   const {email, password} = req.body; 

   let user = await User.findOne({email});
   if(!user){
    res.render("login.ejs", { error: "Invalid email or password" });
   }
    else if(user.password != password){
      res.render("login.ejs", { error: "Incorrect password" });
    } 
    else{
        res.render('profile.ejs',{user});
    }
});

const port = 3000;
app.listen(port, () => console.log(`server is running on port ${port}`))