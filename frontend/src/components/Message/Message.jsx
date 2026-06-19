import { message as antdMessage } from "antd";

const success = (mes = 'Success') => {
    antdMessage.success(mes);
};

const error = (mes = 'Error') => {
    antdMessage.error(mes);
};

const warning = (mes = 'Warning') => {
    antdMessage.warning(mes);
};

export { success, error, warning }