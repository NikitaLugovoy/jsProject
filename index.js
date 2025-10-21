let express = require(`express`);
let app = express();
let port = 3002;

app.listen(port, function () {
    console.log(`http://localhost:${port}`);
})


// Раздача статики
app.use(express.static(`public`));


// Настройка handlebars
const hbs = require('hbs');
app.set('views', 'views');
app.set('view engine', 'hbs');

// Настройка POST-запроса
app.use(express.urlencoded({ extended: true }))


// Настройка БД
let mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/contacts-app');

let contactSchema = new mongoose.Schema({
    firstName:String,
    lastName:String,
    avatar: String,
    rdata: Date,
    phoneNumber:String,
    email:String
});
let Contact = mongoose.model('contact', contactSchema);

app.get(`/`, async function (req, res) {
    let contacts = await Contact.find({}).sort({lastName:1});
    console.log(contacts)
    res.render('index', {
        contacts: contacts
    });  
});

app.get(`/contact-show`, async function (req, res) {
    let contacts = await Contact.find();

    let id = req.query.id;
    let contact = await Contact.findOne({_id: id});
    res.render('index', {
        
        isShow: true,
        contact: contact,
        contacts: contacts
    });   
});

app.get(`/contact-create`, async function (req, res) {
    let contacts = await Contact.find();

    res.render('index', {
        isCreate: true,
        contacts: contacts
    });   
});

app.post(`/contact-create`, async function (req, res) {
    let firstName = req.body.firstName;
    let lastName = req.body.lastName;
    let phoneNumber = req.body.phoneNumber;
    let email = req.body.email;
    let rdata = req.body.rdata;
    

    let contact = new Contact({
        firstName: firstName,
        lastName: lastName,
        phoneNumber: phoneNumber,
        email: email, 
        rdata: rdata, 
        avatar:"https://grizly.club/uploads/posts/2023-08/1692743286_grizly-club-p-kartinki-kruzhok-dlya-avatarki-bez-fona-61.png"
    })

    try {
        await contact.save ();
        res.redirect(`/`);
    } catch(err) {
        res.send('Ошибка добавления, попробуйте ещё раз!');
    }
});

app.get('/contact-edit', async function (req, res) {
    let id = req.query.id;
    let contact = await Contact.findOne({ _id: id });
    let contacts = await Contact.find();
    res.render('index', {
        isEdit: true,
        contact: contact,
        contacts: contacts,
    });
});


app.post('/contact-edit', async function (req, res) {
    let id = req.body.id;
    let firstName = req.body.firstName;
    let lastName = req.body.lastName;
    let phoneNumber = req.body.phoneNumber;
    let email = req.body.email;

    try {
        await Contact.findByIdAndUpdate(id, {
            firstName: firstName,
            lastName: lastName,
            phoneNumber: phoneNumber,
            email: email,
        });
        res.redirect('/');
    } catch (err) {
        res.send('Ошибка редактирования, попробуйте ещё раз!');
    }
});

app.get(`/remove`, async function (req, res){
    await Contact.deleteOne({
        _id: req.query._id
    })

    res.redirect('/');
})