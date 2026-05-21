import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Interface para tipar os dados decodificados do token
interface TokenPayload {
  id: string;
  email: string;
}

// Estendendo a interface Request do Express para incluir o user
export interface CustomRequest extends Request {
  user?: TokenPayload;
}

export function authMiddleware(
  req: CustomRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ error: 'Token não fornecido' });
    return;
  }

  // O formato padrão do header é "Bearer TOKEN_AQUI"
  const parts = authHeader.split(' ');

  if (parts.length !== 2) {
    res.status(401).json({ error: 'Erro no formato do token' });
    return;
  }

  const [scheme, token] = parts;

  if (!/^Bearer$/i.test(scheme)) {
    res.status(401).json({ error: 'Token mal formatado' });
    return;
  }

  try {
    const secret = process.env.JWT_SECRET || 'segredo_padrao';
    
    // Verifica e decodifica o token
    const decoded = jwt.verify(token, secret) as TokenPayload;

    // Adiciona as informações do usuário ao objeto request
    req.user = decoded;

    return next();
  } catch (err) {
    res.status(401).json({ error: 'Token inválido ou expirado' });
    return;
  }
}
