class ApiResponse {
  constructor(status, data) {
    this.status = status;
    this.data = data;
  }
  send(res) {
    return res.status(this.status).json({ data: this.data });
  }
}
export default ApiResponse;
