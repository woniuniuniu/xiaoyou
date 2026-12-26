// Generic credentials are scoped to the current Windows account on this device.
use windows_sys::Win32::{
    Foundation::{GetLastError, ERROR_NOT_FOUND},
    Security::Credentials::*,
};
#[cfg(not(test))]
const TARGET: &str = "org.woniu.citrus.planner/DeepSeek";
#[cfg(test)]
const TARGET: &str = "org.woniu.citrus.planner/test-only";

fn target() -> Vec<u16> {
    TARGET.encode_utf16().chain([0]).collect()
}

pub fn save(key: &str) -> Result<(), String> {
    let mut name = target();
    let mut user: Vec<u16> = "DeepSeek\0".encode_utf16().collect();
    let mut bytes = key.as_bytes().to_vec();
    // Zero is valid for all unused fields. CredWrite copies the blob before returning.
    let mut c: CREDENTIALW = unsafe { std::mem::zeroed() };
    c.Type = CRED_TYPE_GENERIC;
    c.TargetName = name.as_mut_ptr();
    c.UserName = user.as_mut_ptr();
    c.Persist = CRED_PERSIST_LOCAL_MACHINE;
    c.CredentialBlob = bytes.as_mut_ptr();
    c.CredentialBlobSize = bytes.len() as u32;
    if unsafe { CredWriteW(&c, 0) } == 0 {
        return Err("无法保存到 Windows 凭据管理器".into());
    }
    Ok(())
}

pub fn read() -> Result<Vec<u8>, String> {
    let mut ptr = std::ptr::null_mut();
    let error = "请检查 Windows 凭据管理器或重新配置 Key";
    // CredRead owns the structure and blob until the matching CredFree.
    unsafe {
        if CredReadW(target().as_ptr(), CRED_TYPE_GENERIC, 0, &mut ptr) == 0 || ptr.is_null() {
            return Err(error.into());
        }
        let c = &*ptr;
        let result = if !c.CredentialBlob.is_null() && (12..=256).contains(&c.CredentialBlobSize) {
            Ok(
                std::slice::from_raw_parts(c.CredentialBlob, c.CredentialBlobSize as usize)
                    .to_vec(),
            )
        } else {
            Err(error.into())
        };
        CredFree(ptr.cast());
        result
    }
}

pub fn delete() -> Result<(), String> {
    let name = target();
    if unsafe {
        CredDeleteW(name.as_ptr(), CRED_TYPE_GENERIC, 0) != 0 || GetLastError() == ERROR_NOT_FOUND
    } {
        Ok(())
    } else {
        Err("无法从 Windows 凭据管理器删除".into())
    }
}

#[test]
fn credential_round_trip() {
    for sample in ["sk-test-not-a-real-key", "sk-test-replacement"] {
        save(sample).unwrap();
        assert!(read().unwrap() == sample.as_bytes());
    }
    delete().unwrap();
    assert!(read().is_err());
    delete().unwrap();
}
