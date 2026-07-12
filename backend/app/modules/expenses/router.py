from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List
from pydantic import BaseModel, Field
from app.db.session import get_session
from app.db.models import Expense, Vehicle
from app.modules.auth.dependencies import get_current_user, require_admin_or_finance

router = APIRouter(dependencies=[Depends(require_admin_or_finance)])

class ExpenseBase(BaseModel):
    vehicle_id: int
    category: str
    amount: float = Field(gt=0)
    description: str
    date: str  # YYYY-MM-DD

class ExpenseCreate(ExpenseBase):
    pass

@router.get("", response_model=List[Expense])
def get_expenses(
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    return session.exec(select(Expense)).all()

@router.post("", response_model=Expense, status_code=status.HTTP_201_CREATED)
def create_expense(
    expense_in: ExpenseCreate,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    vehicle = session.get(Vehicle, expense_in.vehicle_id)
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vehicle with ID {expense_in.vehicle_id} not found"
        )
        
    db_expense = Expense(**expense_in.model_dump())
    session.add(db_expense)
    session.commit()
    session.refresh(db_expense)
    return db_expense
