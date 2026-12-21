const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();
app.use(cors());
app.use(express.json());
let users = {};
const PAYSTACK_SECRET = "sk_live_YOUR_SECRET_KEY_HERE";

app.post('/login', (req,res)=>{
  const {phone,password}=req.body;
  if(!users[phone]) users[phone]={phone,password,balance:0,bets:[]};
  if(users[phone].password!==password) return res.json({error:"Wrong password"});
  res.json({token:phone, balance:users[phone].balance});
});

app.post('/verify-deposit', async (req,res)=>{
  const {reference, amount}=req.body;
  const phone=req.headers.authorization;
  try{
    let verify = await axios.get(`https://api.paystack.co/transaction/verify/${reference}`, {headers:{Authorization:`Bearer ${PAYSTACK_SECRET}`}});
    if(verify.data.data.status==="success"){
      users[phone].balance += Number(amount);
      return res.json({newBalance:users[phone].balance});
    }
  }catch(e){}
  res.json({error:"Payment no confirm"});
});

app.post('/place-bet', (req,res)=>{
  const {selections, stake}=req.body;
  const phone=req.headers.authorization;
  let user=users[phone];
  if(!user || user.balance < stake) return res.json({message:"You no get enough balance. Deposit first."});
  user.balance -= stake;
  user.bets.push({selections, stake, status:"pending"});
  res.json({newBalance:user.balance, message:"Real bet placed!"});
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log("9jaWin Backend Running"));
