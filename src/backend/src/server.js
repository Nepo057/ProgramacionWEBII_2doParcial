<<<<<<< HEAD

=======
require('dotenv').config();
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
const app = require('./app');
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor backend escuchando en el puerto ${PORT}`);
});