import { Request, Response } from "express";

import * as authService from "../services/auth.service";

export class AuthController {
  public async signup(req: Request, res: Response): Promise<Response> {
    const resultado = await authService.signup(req.body);

    return res.status(201).json({
      success: true,
      data: resultado,
    });
  }

  public async login(req: Request, res: Response): Promise<Response> {
    const resultado = await authService.login(req.body);

    return res.status(200).json({
      success: true,
      data: resultado,
    });
  }
}

export default new AuthController();
