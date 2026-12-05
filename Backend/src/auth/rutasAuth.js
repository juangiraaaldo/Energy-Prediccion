import bcrypt from 'bcrypt';
import { Router } from 'express';
import { body } from 'express-validator';
import jwt from 'jsonwebtoken';
import { consultar } from '../api/db.js';
import { ErrorHttp, validarPeticion } from '../api/errores.js';

export const rutasAuth = Router();

rutasAuth.post(
  '/login',
  body('correo').isEmail().withMessage('debe ser un correo válido').normalizeEmail(),
  body('password').isString().isLength({ min: 1 }).withMessage('es obligatoria'),
  validarPeticion,
  async (req, res, next) => {
    try {
      const { rows } = await consultar(
        'SELECT id, correo, password_hash, rol FROM usuarios WHERE correo = $1',
        [req.body.correo],
      );
      const usuario = rows[0];
      const coincide = usuario && (await bcrypt.compare(req.body.password, usuario.password_hash));
      if (!coincide) throw new ErrorHttp(401, 'Correo o contraseña incorrectos.');

      const token = jwt.sign({ sub: usuario.id, rol: usuario.rol }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRA ?? '8h',
      });
      // Nunca se devuelve el hash de la contraseña.
      res.json({ token, usuario: { id: usuario.id, correo: usuario.correo, rol: usuario.rol } });
    } catch (error) {
      next(error);
    }
  },
);
