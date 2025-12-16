import express from "express";
import * as authRepository from "../data/auth.mjs";
import * as bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { config } from "../config.mjs";

// const secretKey = "abcdefg1234!@#$";
// const bcryptSaltRounds = 10;
// const jwtExpiresInDays = "2d";

async function createJwtToken(id) {
  return jwt.sign({ id }, config.jwt.secretKey, {
    expiresIn: config.jwt.expiresInSec,
  });
}

export async function signup(req, res, next) {
  const { username, password, name } = req.body;

  // 회원 중복 체크
  const found = await authRepository.findByUserid(username);
  if (found) {
    return res.status(409).json({ message: `${username}이 이미 있습니다` });
  }

  const { url } = req.body;
  const hashed = bcrypt.hashSync(password, config.bcrypt.saltRounds);
  const user = await authRepository.createUser({
    username,
    password: hashed,
    name,
    url,
  });

  const token = await createJwtToken(user.id);
  res
    .status(201)
    .json({ token, username: user.username, name: user.name, url: user.url, role: user.role });
}

export async function login(req, res, next) {
  const { username, password } = req.body;
  const user = await authRepository.findByUserid(username);
  if (!user) {
    res.status(401).json(`${username}를 찾을 수 없음`);
  }
  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    return res.status(401).json({ message: `아이디 또는 비밀번호 확인` });
  }

  const token = await createJwtToken(user.id);
  res.status(200).json({ token, username, role: user.role, name: user.name, url: user.url });
}

export async function me(req, res, next) {
  const user = await authRepository.findById(req.id);
  if (!user) {
    return res.status(404).json({ message: "일치하는 사용자가 없음" });
  }
  res.status(200).json({ 
    token: req.token, 
    username: user.username,
    role: user.role,
    name: user.name,
    url: user.url
  });
}
