from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="SupplySphere Analytics & MRP Service", version="1.0.0")

class MRPRequest(BaseModel):
    item_id: int
    current_stock: int
    projected_demand: int
    lead_time_days: int

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "analytics-mrp"}

@app.post("/api/analytics/mrp")
def calculate_mrp(data: MRPRequest):
    safety_stock = 20
    net_requirement = data.projected_demand + safety_stock - data.current_stock
    shortage = net_requirement if net_requirement > 0 else 0
    
    return {
        "item_id": data.item_id,
        "current_stock": data.current_stock,
        "projected_demand": data.projected_demand,
        "net_requirement": net_requirement,
        "shortage_detected": shortage > 0,
        "recommended_reorder_qty": shortage
    }