package com.liftlog.stats.api;

import com.liftlog.global.error.BusinessException;
import com.liftlog.global.error.ErrorCode;

class InvalidParameterException extends BusinessException {

    InvalidParameterException(String parameter) {
        super(ErrorCode.INVALID_INPUT, "지원하지 않는 " + parameter + " 값입니다.");
    }
}
