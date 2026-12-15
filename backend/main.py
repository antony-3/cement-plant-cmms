from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import get_db
from auth import hash_password, verify_password
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timezone


app = FastAPI(title="Plant Maintenance & Breakdown API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)



class AuthRequest(BaseModel):
    employee_number:str
    password: str

class TaskCreate(BaseModel):
    task_type :str 
    equipment_id : Optional[str] = None
    equipment_name : str
    description : str
    assigned_to : Optional[str] = None
    created_by : str
    status : Optional[str] = "PENDING"
    root_cause : Optional[str] = None
    action_taken : Optional[str] = None
    photo_url: Optional[str] = None

class TaskComplete(BaseModel):
    root_cause : Optional[str] = None
    action_taken : str
    completed_by: Optional[str] = None
    photo_url: Optional[str] = None

class SopCreate(BaseModel):
    title: str
    category: str
    objective: str
    pre_checks: Optional[str] = None
    steps: str
    created_by: str

class SopUpdate(BaseModel):
    title: str
    category: str
    objective: str
    pre_checks: Optional[str] = None
    steps: str
    updated_by: str

class TaskUpdate(BaseModel):
    equipment_name: str
    equipment_code: Optional[str] = None
    description: str
    root_cause: Optional[str] = None
    action_taken: Optional[str] = None
    updated_by: str
    photo_url: Optional[str] = None


@app.get("/")
async def home():
    return{"message": "Plant Maintenance API is online"}

@app.get("/employees")
async def get_all_employees(db: Session = Depends(get_db)):
    #   Run a raw SQL query to fetch our whitelisted employees
    result = db.execute(text("SELECT employee_number, full_name, role, is_registered FROM employees"))

    # Convert the database rows into clean JSON dictionaries
    employees =[
        {
            "employee_number" : row.employee_number,
            "full_name" : row.full_name,
            "role" : row.role,
            "is_registered": row.is_registered
        }

        for row in result
    ]

    return {"employees": employees}

@app.post("/register")
async def register_employee(data:AuthRequest, db: Session = Depends(get_db)):
    emp_num = data.employee_number.strip().upper()

    # Check if employee exists
    query = text("SELECT employee_number, full_name, role, is_registered FROM employees WHERE employee_number = :emp")
    employee = db.execute(query, {"emp" : emp_num}).fetchone()

    if not employee:
        raise HTTPException(status_code=404, detail="Employee number not found on department whitelist.")
    if employee.is_registered:
        raise HTTPException(status_code=404, detail="This employee account is already registered. Please log in.")

    # Hash the password and update the password

    hashed = hash_password(data.password)
    update_query = text(
        """
        UPDATE employees
        SET password_hash = :pw, is_registered = TRUE
        WHERE employee_number = :emp
        """
    )
    db.execute(update_query, {'pw':hashed, 'emp': emp_num})
    db.commit()

    return {
        "message" : f"Registration successful! Welcome, {employee.full_name}.",
        "employee_number": employee.employee_number,
        "full_name":employee.full_name,
        "role":employee.role

    }

@app.post("/login")
async def login_employee(data:AuthRequest, db:Session=Depends(get_db)):
    emp_num = data.employee_number.strip().upper()

    # Fetch employee record
    query = text("SELECT employee_number, full_name, role, password_hash, is_registered FROM employees WHERE employee_number = :emp")
    employee = db.execute(query, {"emp":emp_num}).fetchone()

    if not employee:
        raise HTTPException(status_code=404, detail="Invalid employee number.")
    if not employee.is_registered or not employee.password_hash:
        raise HTTPException(status_code=400, detail="Account not claimed yet. Please register first")

    # Verify the password
    if not verify_password(data.password, employee.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect password.")

    return{
        "message" : "Login successful !",
        "employee_number" : employee.employee_number,
        "full_name": employee.full_name,
        "role": employee.role 

    }

@app.get("/tasks")
async def get_tasks(search:Optional[str] = None, db:Session=Depends(get_db)):
    if search:
        query = text(
            """
            SELECT t.*, 
                   e.full_name AS assigned_name,
                   c.full_name AS creator_name,
                   u.full_name AS editor_name
            FROM maintenance_tasks t 
            LEFT JOIN employees e ON t.assigned_to = e.employee_number
            LEFT JOIN employees c ON t.created_by = c.employee_number
            LEFT JOIN employees u ON t.updated_by = u.employee_number
            WHERE t.equipment_name ILIKE :kw
                OR t.equipment_id ILIKE :kw
                OR t.description ILIKE :kw
                OR t.root_cause ILIKE :kw
                OR t.action_taken ILIKE :kw
                OR e.full_name ILIKE :kw
                OR c.full_name ILIKE :kw
            ORDER BY t.created_at DESC
            """
        )
        result = db.execute(query, {"kw": f"%{search}%"})
    else:
        query = text(
            """
            SELECT t.*, 
                   e.full_name AS assigned_name,
                   c.full_name AS creator_name,
                   u.full_name AS editor_name
            FROM maintenance_tasks t 
            LEFT JOIN employees e ON t.assigned_to = e.employee_number
            LEFT JOIN employees c ON t.created_by = c.employee_number
            LEFT JOIN employees u ON t.updated_by = u.employee_number
            ORDER BY t.created_at DESC
            """
        )
        result = db.execute(query)

    tasks = [dict(row._mapping) for row in result]
    return {"tasks" : tasks}

@app.post("/tasks")
async def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    t_type = task.task_type.strip().upper()
    if t_type not in ["PLANNED", "BREAKDOWN"]:
        raise HTTPException(status_code=400, detail="task_type must be PLANNED or BREAKDOWN")

    if t_type == "PLANNED":
        role_query = text("SELECT role FROM employees WHERE employee_number = :emp")
        creator_role = db.execute(role_query, {"emp": task.created_by.strip().upper()}).scalar()
        allowed_planners = [
            "HOD",
            "ELECTRICAL ENGINEER",
            "INSTRUMENTATION ENGINEER",
            "ELECTRICAL SUPERVISOR",
            "INSTRUMENTATION SUPERVISOR",
        ]

        if creator_role not in allowed_planners:
            raise HTTPException(status_code=403, detail="Only HODs, Engineers, or Supervisors can log Planned Work.")

    if t_type == "BREAKDOWN":
        if not task.root_cause or not task.root_cause.strip():
            raise HTTPException(status_code=400, detail="Root cause is required before logging a breakdown.")
        if not task.action_taken or not task.action_taken.strip():
            raise HTTPException(status_code=400, detail="Solution / action taken is required—log breakdowns only after resolving the fault.")
        task.status = "COMPLETED"

    resolved_clause = "NOW()" if task.status == "COMPLETED" else "NULL"

    query = text(
        f"""
        INSERT INTO maintenance_tasks
        (task_type, equipment_id, equipment_name, description, assigned_to, created_by, status, root_cause, action_taken, resolved_at, photo_url)
        VALUES
        (:t_type, :eq_id, :eq_name, :desc, :assigned, :creator, :status, :cause, :action, {resolved_clause}, :photo_url)
        RETURNING task_id
        """
    )

    new_id = db.execute(
        query,
        {
            "t_type": t_type,
            "eq_id": task.equipment_id,
            "eq_name": task.equipment_name,
            "desc": task.description,
            "assigned": task.assigned_to,
            "creator": task.created_by.strip().upper(),
            "status": task.status,
            "cause": task.root_cause,
            "action": task.action_taken,
            "photo_url": task.photo_url,
        },
    ).scalar()

    db.commit()

    return {"message": "Maintenance task logged successfully!", "task_id": new_id}

@app.put("/tasks/{task_id}/complete")
async def complete_task(task_id: int, completion: TaskComplete, db: Session = Depends(get_db)):
    task_row = db.execute(
        text("SELECT task_type, assigned_to FROM maintenance_tasks WHERE task_id = :tid"),
        {"tid": task_id},
    ).fetchone()

    if not task_row:
        raise HTTPException(status_code=404, detail="Task not found.")

    if task_row.task_type == "PLANNED" and task_row.assigned_to and completion.completed_by:
        completer_id = completion.completed_by.strip().upper()
        if task_row.assigned_to.strip().upper() != completer_id:
            raise HTTPException(
                status_code=403,
                detail="Only the employee assigned to this planned task can mark it as completed.",
            )

    db.execute(
        text(
            """
            UPDATE maintenance_tasks
            SET status = 'COMPLETED',
                action_taken = :act,
                photo_url = COALESCE(:photo_url, photo_url)
                resolved_at = NOW(),
            WHERE task_id = :tid
            """
        ),
        {"act": completion.action_taken,
         "photo_url": completion.photo_url,
         "tid": task_id
        },
    )
    db.commit()
    return {"message": f"Task #{task_id} marked as completed!"}



@app.put("/tasks/{task_id}")
async def update_task(task_id: int, task: TaskUpdate, db: Session = Depends(get_db)):
    editor_id = task.updated_by.strip().upper()
    role = db.execute(
        text("SELECT role FROM employees WHERE employee_number = :emp"),
        {"emp": editor_id},
    ).scalar()

    existing = db.execute(
        text(
            """
            SELECT task_type, status, created_by, assigned_to, created_at, 
            resolved_at, equipment_name, equipment_id, description
            FROM maintenance_tasks
            WHERE task_id = :tid
            """
        ),
        {"tid": task_id},
    ).fetchone()

    if not existing:
        raise HTTPException(status_code=404, detail="Task not found")

    if existing.task_type == "PLANNED" and existing.status != "COMPLETED":
        raise HTTPException(status_code=400, detail="Pending planned tasks cannot be edited via log edit.")

    is_owner = (
        existing.created_by == editor_id
        if existing.task_type == "BREAKDOWN"
        else existing.assigned_to == editor_id
    )

    if not is_owner:
        raise HTTPException(status_code=403, detail="Only the technician who logged this entry can edit it.")

    ref_time = (
        existing.resolved_at or existing.created_at
        if existing.task_type == "PLANNED"
        else existing.created_at
    )

    if ref_time:
        if ref_time.tzinfo is None:
            ref_time = ref_time.replace(tzinfo=timezone.utc)
        hours_elapsed = (datetime.now(timezone.utc) - ref_time).total_seconds() / 3600
        if hours_elapsed > 24:
            raise HTTPException(status_code=403, detail="24-hour edit window has expired.")

    new_status = existing.status
    if existing.task_type == "BREAKDOWN":
        new_status = "COMPLETED" if (task.action_taken and task.action_taken.strip()) else "PENDING"


    new_status = existing.status
    if existing.task_type == "BREAKDOWN":
        new_status = "COMPLETED" if (task.action_taken and task.action_taken.strip()) else "PENDING"

    code_clean = task.equipment_code.strip().upper() if task.equipment_code else None

    final_eq_name = (
        existing.equipment_name if existing.task_type == "PLANNED" else task.equipment_name
    )
    final_eq_code = (
        existing.equipment_id if existing.task_type == "PLANNED" else code_clean
    )
    final_desc = (
        existing.description if existing.task_type == "PLANNED" else task.description
    )


    db.execute(
        text(
            """
            UPDATE maintenance_tasks
            SET equipment_name = :eq_name,
                equipment_id = :eq_code,
                description = :desc,
                root_cause = :rc,
                action_taken = :act,
                status = :status,
                photo_url = COALESCE(:photo_url, photo_url),
                updated_by = :upd_by,
                updated_at = NOW()
            WHERE task_id = :tid
            """
        ),
        {
            "eq_name": final_eq_name,
            "eq_code": final_eq_code,
            "desc": final_desc,
            "rc": task.root_cause,
            "act": task.action_taken,
            "status": new_status,
            "photo_url": task.photo_url,
            "upd_by": editor_id,
            "tid": task_id,
        },
    )

    db.commit()
    return {"message": f"Task #{task_id} updated successfully."}


@app.delete("/tasks/{task_id}")
async def delete_planned_task(task_id: int, user_emp: str, db: Session = Depends(get_db)):
    deleter_id = user_emp.strip().upper()
    role = db.execute(
        text("SELECT role FROM employees WHERE employee_number = :emp"),
        {"emp": deleter_id},
    ).scalar()

    leadership = [
        "HOD",
        "ELECTRICAL ENGINEER",
        "INSTRUMENTATION ENGINEER",
        "ELECTRICAL SUPERVISOR",
        "INSTRUMENTATION SUPERVISOR",
    ]

    if role not in leadership:
        raise HTTPException(status_code=403, detail="Only HODs, Engineers, or Supervisors can cancel planned tasks.")

    existing = db.execute(
        text("SELECT task_type, status, created_by FROM maintenance_tasks WHERE task_id = :tid"),
        {"tid": task_id},
    ).fetchone()

    if not existing:
        raise HTTPException(status_code=404, detail="Task not found.")
    if existing.task_type == "BREAKDOWN":
        raise HTTPException(status_code=403, detail="Breakdown logs are permanent and cannot be deleted.")
    if existing.status != "PENDING":
        raise HTTPException(status_code=400, detail="Only pending planned tasks can be deleted.")
    if existing.created_by != deleter_id:
        raise HTTPException(status_code=403, detail="Only the manager who assigned this task can cancel it.")

    db.execute(text("DELETE FROM maintenance_tasks WHERE task_id = :tid"), {"tid": task_id})
    db.commit()
    return {"message": f"Planned task #{task_id} deleted."}

@app.get("/sops")
async def get_sops(search: Optional[str] = None, db: Session = Depends(get_db)):
    if search:
        query = text(
            """
            SELECT s.*, e.full_name AS author_name, e.role AS author_role
            FROM sops s
            LEFT JOIN employees e ON s.created_by = e.employee_number
            WHERE s.title ILIKE :kw
                OR s.category ILIKE :kw
                OR s.objective ILIKE :kw
                OR s.steps ILIKE :kw
            ORDER BY s.sop_id ASC

            """
        )

        result = db.execute(query, {"kw": f"%{search}%" })

    else:
        query = text(
            """
            SELECT s.*, e.full_name AS author_name, e.role AS author_role
            FROM sops s
            LEFT JOIN employees e ON s.created_by = e.employee_number
            ORDER BY s.sop_id ASC
            """
        )

        result = db.execute(query)

    sops = [dict(row._mapping) for row in result]
    return {"sops": sops}

@app.post("/sops")
async def create_sop(sop: SopCreate, db: Session = Depends(get_db)):
    creator_id = sop.created_by.strip().upper()

    # Security check
    role_query = text("SELECT role FROM employees WHERE employee_number = :emp")
    creator_role = db.execute(role_query, {"emp": creator_id}).scalar()

    allowed_authors = [
        "HOD",
        "ELECTRICAL ENGINEER",
        "INSTRUMENTATION ENGINEER",
        "ELECTRICAL SUPERVISOR",
        "INSTRUMENTATION SUPERVISOR"
        
    ]

    if creator_role not in allowed_authors:
        raise HTTPException(
            status_code=403,
            detail="Only HODS, Engineers, or Supervisors can create SOPs."
        )
    
    query = text(
        """
        INSERT INTO sops (title, category, objective, pre_checks, steps, created_by)
        VALUES (:title, :cat, :obj, :checks, :steps, :creator)
        RETURNING sop_id
        """
    ) 

    new_id = db.execute(
        query,
        {
            "title": sop.title,
            "cat": sop.category.strip().upper(),
            "obj": sop.objective,
            "checks": sop.pre_checks,
            "steps": sop.steps,
            "creator": creator_id

        }
    ).scalar()

    db.commit()
    return {"message": "SOP published successfully!", "sop_id": new_id}

@app.put("/sops/{sop_id}")
async def update_sop(sop_id: int, sop: SopUpdate, db: Session = Depends(get_db)):
    editor_id = sop.updated_by.strip().upper()
    role_query = text("SELECT role FROM employees WHERE employee_number = :emp")
    editor_role = db.execute(role_query, {"emp": editor_id}).scalar()

    allowed_authors = [
        "HOD",
        "ELECTRICAL ENGINEER",
        "INSTRUMENTATION ENGINEER",
        "ELECTRICAL SUPERVISOR",
        "INSTRUMENTATION SUPERVISOR"
    ]

    if editor_role not in allowed_authors:
        raise HTTPException(status_code=403, detail="Only HODs, Engineers, or Supervisors can edit SOPs.")
    
    query = text(
        """
        UPDATE sops
        SET title = :title,
            category = :cat,
            objective = :obj,
            pre_checks = :checks,
            steps = :steps
        WHERE sop_id = :sid
        RETURNING sop_id
        """
    )

    updated = db.execute(
        query,
        {
            "title": sop.title,
            "cat": sop.category.strip().upper(),
            "obj": sop.objective,
            "checks": sop.pre_checks,
            "steps": sop.steps,
            "sid": sop_id,
        },
    ).scalar()

    if not updated:
        raise HTTPException(status_code=404, detail="SOP not found")

    db.commit()
    return{"message": f"SOP #{sop_id} updated successfully"}

@app.delete("/sops/{sop_id}")
async def delete_sop(sop_id: int, user_emp: str, db: Session = Depends(get_db)):
    delete_id = user_emp.strip().upper()
    role_query = text("SELECT role FROM employees WHERE employee_number = :emp")
    deleter_role = db.execute(role_query, {"emp": delete_id}).scalar()

    allowed_authors = [
        "HOD",
        "ELECTRICAL ENGINEER",
        "INSTRUMENTATION ENGINEER",
        "ELECTRICAL SUPERVISOR",
        "INSTRUMENTATION SUPERVISOR"
    ]

    if deleter_role not in allowed_authors:
        raise HTTPException(status_code=403, detail="Only HODs, Engineers, or Supervisors can delete SOPs.")

    deleted = db.execute(
        text("DELETE FROM sops WHERE sop_id = :sid RETURNING sop_id"),
        {"sid": sop_id},
    ).scalar()

    if not deleted:
        raise HTTPException(status_code=404, detail="SOP not found.")

    db.commit()
    return {"message": f"SOP #{sop_id} deleted successfully"}



