function analyzeEmail(emailText) {
  const text = emailText.toLowerCase();
  const warnings = [];

  const rules = [
    {
      title: "Urgent or threatening language",
      explanation:
        "The message may be pressuring the reader to act quickly or threatening a negative consequence.",
      keywords: [
        "urgent",
        "immediately",
        "act now",
        "within 24 hours",
        "account will be blocked",
        "account suspended",
        "final warning"
      ]
    },
    {
      title: "Request for sensitive information",
      explanation:
        "The message mentions credentials or sensitive details. Be careful with requests for passwords, OTPs, or banking information.",
      keywords: [
        "password",
        "otp",
        "one time password",
        "bank details",
        "credit card",
        "pin number",
        "verify your identity"
      ]
    },
    {
      title: "Account verification language",
      explanation:
        "The message asks the reader to verify an account. Unexpected verification requests should be checked independently.",
      keywords: [
        "verify your account",
        "confirm your account",
        "login to restore",
        "account verification",
        "validate your account"
      ]
    },
    {
      title: "Prize or unexpected reward",
      explanation:
        "Unexpected prizes or rewards can be used to persuade people to click links or share information.",
      keywords: [
        "you have won",
        "claim your prize",
        "winner",
        "free gift",
        "cash reward"
      ]
    },
    {
      title: "Link included in the message",
      explanation:
        "The text appears to contain a web link. Check the destination carefully and do not rely only on the displayed link text.",
      keywords: ["http://", "https://", "www."]
    },
    {
      title: "Unexpected attachment reference",
      explanation:
        "The message mentions an attachment. Do not open unexpected files unless you have verified the sender and context.",
      keywords: ["attachment", "attached file", ".zip", ".exe", ".html"]
    }
  ];

  for (const rule of rules) {
    if (rule.keywords.some((keyword) => text.includes(keyword))) {
      warnings.push({
        title: rule.title,
        explanation: rule.explanation
      });
    }
  }

  let riskLevel = "No common signs found";
  if (warnings.length >= 3) {
    riskLevel = "High";
  } else if (warnings.length >= 1) {
    riskLevel = "Needs attention";
  }

  const nextSteps = [
    "Do not click links or open unexpected attachments.",
    "Do not share passwords, OTPs, PINs, or banking details by replying to an email.",
    "Verify the sender using a known official website, app, or phone number.",
    "If you are unsure, contact the organization through a trusted channel."
  ];

  return {
    riskLevel,
    warningCount: warnings.length,
    warnings,
    nextSteps,
    disclaimer:
      "This educational check cannot prove whether an email is safe or malicious. No detected warning signs do not guarantee that an email is safe."
  };
}

module.exports = { analyzeEmail };
