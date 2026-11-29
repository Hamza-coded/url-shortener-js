class AppResponse {
  constructor(message = 'Success', data = null) {
    this.message = message;
    this.data = data;
  }
}

export default AppResponse