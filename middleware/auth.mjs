import jwt from "jsonwebtoken";
import * as authRepository from "../data/auth.mjs";
import { config } from "../config.mjs";

const AUTH_ERROR = { message: "인증 에러" };

export const isAuth = async (req, res, next) => {
  const authHeader = req.get("Authorization");
  console.log(authHeader);

  if (!(authHeader && authHeader.startsWith("Bearer "))) {
    console.log("헤더 에러");
    return res.status(401).json(AUTH_ERROR);
  }

  // Authorization:Bearer QWWEQREERWEARWARAR==
  const token = authHeader.split(" ")[1];
  // console.log("토큰 분리 성공", token);

  jwt.verify(token, config.jwt.secretKey, async (error, decoded) => {
    if (error) {
      console.log("토큰 에러");
      return res.status(401).json(AUTH_ERROR);
    }
    console.log(decoded);
    const user = await authRepository.findById(decoded.id);
    if (!user) {
      console.log("아이디 없음");
      return res.status(401).json(AUTH_ERROR);
    }
    console.log("user.id:", user.id);
    console.log("user.username:", user.username);
    console.log("user.role:", user.role);
    // 토큰과 사용자 정보를 요청 객체에 저장
    req.token = token;
    req.id = user.id;
    req.username = user.username;
    req.role = user.role;
    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      url: user.url,
    };
    next();
  });
};
