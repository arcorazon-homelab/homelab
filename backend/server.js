const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); // Requerimos el permiso de entrada

const app = express();
app.use(cors({
  origin: '*' 
})); // Permitimos que Angular (puerto 4200) entre sin problemas
app.use(express.json());

// REEMPLAZA ESTOS DATOS CON LOS DE TU LXC
const dbUser = 'sa';
const dbPass = 'AdminSQL1';
const dbIp = '192.168.68.31'; // La IP que le diste al LXC
const dbName = 'mi_base_de_datos';

// 1. Conexión a MongoDB (la que ya tenías)
//const mongoURI = `mongodb://${dbUser}:${dbPass}@${dbIp}:27017/${dbName}?authSource=admin`;
const mongoURI = `mongodb://${process.env.DB_USER}:${process.env.DB_PASS}@${process.env.DB_IP}:27017/${process.env.DB_NAME}?authSource=admin`;

mongoose.connect(mongoURI)
  .then(() => console.log('✅ Conectado a MongoDB en Proxmox'))
  .catch(err => console.error('❌ Error al conectar:', err));

app.get('/', (req, res) => {
  res.send('<h1>¡App Dockerizada!</h1><p>Conexión a base de datos externa: OK</p>');
});



app.get('/api/health', async (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'Conectado' : 'Desconectado';
  
  res.json({
    status: 'ok',
    uptime: process.uptime(), // Cuánto tiempo lleva prendido el servidor
    database: dbStatus,
    timestamp: new Date()
  });
});



const jwt = require('jsonwebtoken');
const SECRET_KEY = "mi_clave_super_secreta_123"; // En producción va en una variable de entorno

// 1. RUTA PARA LOGIN (Genera el token)
app.post('/api/login', (req, res) => {
  const { user, pwd } = req.body;

  // Validación súper simple (aquí podrías buscar en MongoDB)
  if (user === 'armando-client' && pwd === '1234') {
    // Creamos el token que expira en 10 minutos
    const token = jwt.sign({ user }, SECRET_KEY, { expiresIn: '10s' });
    return res.json({ token });
  }

  res.status(401).send("Usuario o contraseña incorrectos");
});

// 2. MIDDLEWARE (El "Cadenero" del antro)
// Esta función revisará si el token es válido antes de dejar pasar a las rutas
const verificarToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Sacamos el token del "Bearer <token>"

  if (!token) return res.status(403).send("Token requerido");

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(401).send("Token inválido o expirado");
    req.user = decoded;
    next(); // ¡Todo bien! Pasa a la siguiente función
  });
};

// 2. Definir un Modelo (Cómo luce un usuario en tu DB)
const Usuario = mongoose.model('Usuario', { nombre: String, email: String });

// 4. RUTA TEMPORAL PARA CREAR UN USUARIO DESDE EL NAVEGADOR
app.get('/api/crear-prueba', async (req, res) => {
  try {
    const nuevo = new Usuario({ nombre: "Armando", email: "arcorazon@gmail.com" });
    await nuevo.save();
    res.send("✅ Usuario de prueba creado con éxito. ¡Vuelve a Angular!");
  } catch (error) {
    res.status(500).send("Error al crear: " + error);
  }
});

// 3. LA RUTA MÁGICA: Aquí es donde Angular vendrá a buscar
app.get('/api/usuarios', verificarToken, async (req, res) => {
  try {
    const usuarios = await Usuario.find(); // Busca todos los usuarios en la DB
    res.json(usuarios); // Se los envía a Angular en formato JSON
  } catch (error) {
    res.status(500).send("Error al obtener usuarios");
  }
});


// Ruta para RECIBIR datos desde Angular
app.post('/api/usuarios', verificarToken, async (req, res) => {
  try {
    const nuevoUsuario = new Usuario(req.body); // Toma los datos del formulario
    await nuevoUsuario.save();
    res.status(201).json(nuevoUsuario); // Responde con el usuario creado
  } catch (error) {
    res.status(400).send("Error al guardar: " + error);
  }
});

// Ruta para ELIMINAR un usuario por su ID
app.delete('/api/usuarios/:id', verificarToken, async (req, res) => {
  try {
    const id = req.params.id; // Obtenemos el ID de la URL
    const resultado = await Usuario.findByIdAndDelete(id);
    
    if (!resultado) {
      return res.status(404).send("Usuario no encontrado");
    }
    
    res.json({ mensaje: "Usuario eliminado correctamente" });
  } catch (error) {
    res.status(500).send("Error al eliminar: " + error);
  }
});

// Ruta para ACTUALIZAR un usuario
app.put('/api/usuarios/:id', verificarToken, async (req, res) => {
  try {
    const id = req.params.id;
    const datosActualizados = req.body;
    
    // { new: true } sirve para que MongoDB nos devuelva el usuario ya modificado
    const usuarioEditado = await Usuario.findByIdAndUpdate(id, datosActualizados, { new: true });
    
    res.json(usuarioEditado);
  } catch (error) {
    res.status(500).send("Error al editar: " + error);
  }
});


app.listen(3000, () => {
  console.log('🚀 Backend escuchando en el puerto 3000');
});






