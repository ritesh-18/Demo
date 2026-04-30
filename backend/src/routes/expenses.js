import express from 'express';
import { createExpense, listExpenses } from '../controllers/expensesController.js';

export const expensesRouter = express.Router();

expensesRouter.get('/', listExpenses);
expensesRouter.post('/', createExpense);
