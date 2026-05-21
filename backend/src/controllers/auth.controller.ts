import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { Usuario } from '../models/usuario.model';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'sua_chave_secreta_super_segura';

export class AuthController {
  
  // 1. Registro de Usuário
  public async register(req: Request, res: Response): Promise<Response> {
    try {
      const { name, email, password } = req.body;

      // Verificar se o usuário já existe
      const userExists = await Usuario.findOne({ where: { email } });
      if (userExists) {
        return res.status(400).json({ error: 'E-mail já cadastrado.' });
      }

      // Criptografar a senha
      const hashedPassword = await bcrypt.hash(password, 10);

      // Criar e salvar o usuário no banco de dados
      const user = await Usuario.create({
        nome: name,
        email,
        senhaHash: hashedPassword,
      });

      return res.status(201).json({ 
        message: 'Usuário registrado com sucesso!',
        userId: user.id 
      });
    } catch (error) {
      return res.status(500).json({ error: 'Erro interno no servidor.' });
    }
  }

  // 2. Login de Usuário
  public async login(req: Request, res: Response): Promise<Response> {
    try {
      const { email, password } = req.body;

      // Buscar o usuário pelo e-mail
      const user = await Usuario.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
      }

      // Comparar a senha fornecida com a senha criptografada do banco
      const isPasswordValid = await bcrypt.compare(password, user.senhaHash);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
      }

      // Gerar o Token JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '1d' } // O token expira em 1 dia
      );

      return res.status(200).json({
        message: 'Login realizado com sucesso!',
        token,
        user: { id: user.id, name: user.nome, email: user.email }
      });
    } catch (error) {
      return res.status(500).json({ error: 'Erro interno no servidor.' });
    }
  }
}